"use client";
import {
  createContext,
  FormEvent,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  api,
  ApiError,
  errorText,
  Genre,
  Movie,
  Page,
  Source,
} from "../lib/api";
import { blank, Draft } from "./components/movie-draft";
import Confirmation from "./components/confirmation";

export type Dashboard = {
  movies: {
    total: number;
    published: number;
    draft: number;
    featured: number;
  };
  genres: number;
  viewers: {
    playback_sessions_24h: number;
  };
  recent_activity: {
    id: number;
    action: string;
    description: string;
    created_at: string;
  }[];
};

export type Filters = {
  q: string;
  published: string;
  featured: string;
  genre: string;
  per_page: string;
};

type StudioContextValue = {
  token: string;
  email: string;
  password: string;
  setEmail: (value: string) => void;
  setPassword: (value: string) => void;
  login: (e: FormEvent) => Promise<void>;
  logout: () => Promise<void>;
  menuOpen: boolean;
  setMenuOpen: (value: boolean | ((prev: boolean) => boolean)) => void;
  busy: boolean;
  loading: boolean;
  error: string;
  message: string;
  setMessage: (value: string) => void;
  movies: Movie[];
  genres: Genre[];
  dashboard: Dashboard | null;
  page: number;
  last: number;
  setPage: (page: number) => void;
  filters: Filters;
  filter: (key: keyof Filters, value: string) => void;
  applyFilters: () => void;
  draft: Draft;
  editing: number | null;
  fieldErrors: Record<string, string[]>;
  field: <K extends keyof Draft>(key: K, value: Draft[K]) => void;
  source: (index: number, patch: Partial<Source>) => void;
  save: (e: FormEvent) => Promise<void>;
  clearEditor: () => void;
  edit: (movie: Movie) => void;
  loadMovie: (id: number) => Promise<void>;
  startCreate: () => void;
  mutate: (movie: Movie, remove?: boolean) => Promise<void>;
  dirty: boolean;
  prepareLeave: () => boolean;
  refresh: () => void;
};

const StudioContext = createContext<StudioContextValue | null>(null);

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error("useStudio must be used within StudioProvider");
  return ctx;
}

function movieToDraft(m: Movie): Draft {
  return {
    title: m.title,
    slug: m.slug,
    synopsis: m.synopsis || "",
    release_year: String(m.release_year || ""),
    duration_minutes: String(m.duration_minutes || ""),
    poster_url: m.poster_url || "",
    backdrop_url: m.backdrop_url || "",
    published: !!m.published,
    featured: m.featured,
    genres: m.genres.map((g) => g.slug),
    sources: (m.sources || []).map((s) => ({ ...s })),
  };
}

export default function StudioProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmation, setConfirmation] = useState<Movie | null>(null);
  const confirmationResolve = useRef<((value: boolean) => void) | null>(null);
  function confirmDelete(movie: Movie) {
    return new Promise<boolean>((resolve) => {
      confirmationResolve.current = resolve;
      setConfirmation(movie);
    });
  }
  function closeConfirmation(value: boolean) {
    confirmationResolve.current?.(value);
    confirmationResolve.current = null;
    setConfirmation(null);
  }
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [filters, setFilters] = useState<Filters>({
    q: "",
    published: "",
    featured: "",
    genre: "",
    per_page: "50",
  });
  const [query, setQuery] = useState("");
  const [clean, setClean] = useState(() => JSON.stringify(blank()));
  const [token, setToken] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [movies, setMovies] = useState<Movie[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [page, setPage] = useState(1);
  const [last, setLast] = useState(1);
  const [draft, setDraft] = useState<Draft>(blank);
  const [editing, setEditing] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [revision, setRevision] = useState(0);
  const dirty = JSON.stringify(draft) !== clean;

  function resetEditor() {
    setDraft(blank());
    setClean(JSON.stringify(blank()));
    setEditing(null);
    setFieldErrors({});
  }

  function discard() {
    return !dirty || window.confirm("Discard unsaved movie changes?");
  }

  function prepareLeave() {
    if (!discard()) return false;
    if (dirty || editing !== null) resetEditor();
    return true;
  }

  function clearEditor() {
    if (!discard()) return;
    resetEditor();
    router.push("/movies");
  }

  function startCreate() {
    if (!discard()) return;
    resetEditor();
    router.push("/movies/new");
  }

  useEffect(() => {
    if (!dirty) return;
    const leave = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", leave);
    return () => window.removeEventListener("beforeunload", leave);
  }, [dirty]);

  useEffect(() => {
    const expired = (e: Event) => {
      if ((e as CustomEvent<string>).detail === token) {
        setToken("");
        setMovies([]);
        setDashboard(null);
        setError("Your session expired. Please sign in again.");
      }
    };
    window.addEventListener("hyperline:expired", expired);
    return () => window.removeEventListener("hyperline:expired", expired);
  }, [token]);

  function fail(e: unknown) {
    if (e instanceof ApiError) setFieldErrors(e.errors);
    setError(errorText(e));
  }

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    setLoading(true);
    setError("");
    Promise.all([
      api<Page<Movie>>(`/admin/movies?page=${page}&${query}`, token, {
        signal: controller.signal,
      }),
      api<{
        data: Genre[];
      }>("/admin/genres", token, { signal: controller.signal }),
      api<{
        data: Dashboard;
      }>("/admin/dashboard", token, { signal: controller.signal }),
    ])
      .then(([list, g, d]) => {
        setMovies(list.data);
        setLast(list.meta.last_page);
        setGenres(g.data);
        setDashboard(d.data);
      })
      .catch((e) => {
        if (!controller.signal.aborted) fail(e);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [token, page, revision, query]);

  async function login(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const j = await api<{
        data: {
          token: string;
        };
      }>("/admin/login", "", {
        method: "POST",
        body: JSON.stringify({ email, password, device_name: "HyperLine CMS" }),
      });
      setToken(j.data.token);
      setPassword("");
      setMessage("");
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    if (!discard()) return;
    setBusy(true);
    setError("");
    try {
      await api("/admin/logout", token, { method: "POST" });
      setToken("");
      setMovies([]);
      setDashboard(null);
      resetEditor();
      setMessage("Signed out.");
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  }

  function field<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
  }

  function source(index: number, patch: Partial<Source>) {
    setDraft((d) => ({
      ...d,
      sources: d.sources.map((s, i) =>
        i === index
          ? { ...s, ...patch }
          : patch.is_default
            ? { ...s, is_default: false }
            : s,
      ),
    }));
  }

  function applyMovie(m: Movie) {
    const next = movieToDraft(m);
    setFieldErrors({});
    setEditing(m.id);
    setDraft(next);
    setClean(JSON.stringify(next));
    setError("");
    setMessage("");
  }

  function edit(m: Movie) {
    if (!discard()) return;
    applyMovie(m);
    router.push(`/movies/${m.id}`);
  }

  const loadMovie = useCallback(
    async (id: number) => {
      if (editing === id) return;
      setBusy(true);
      setError("");
      try {
        const cached = movies.find((m) => m.id === id);
        if (cached) {
          applyMovie(cached);
          return;
        }
        const j = await api<{ data: Movie }>(`/admin/movies/${id}`, token);
        applyMovie(j.data);
      } catch (e) {
        fail(e);
      } finally {
        setBusy(false);
      }
    },
    // movies/editing/token intentionally drive reload decisions
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [editing, movies, token],
  );

  async function save(e: FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const body = {
        ...draft,
        slug: draft.slug || undefined,
        synopsis: draft.synopsis || null,
        release_year: draft.release_year ? Number(draft.release_year) : null,
        duration_minutes: draft.duration_minutes
          ? Number(draft.duration_minutes)
          : null,
        poster_url: draft.poster_url || null,
        backdrop_url: draft.backdrop_url || null,
        sources: draft.sources.map((s) => ({
          ...s,
          quality: s.quality || null,
          language: s.language || null,
        })),
      };
      await api(editing ? `/admin/movies/${editing}` : "/admin/movies", token, {
        method: editing ? "PATCH" : "POST",
        body: JSON.stringify(body),
      });
      resetEditor();
      setRevision((r) => r + 1);
      setMessage("Movie saved.");
      router.push("/movies");
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  }

  async function mutate(m: Movie, remove = false) {
    if (editing === m.id && !discard()) return;
    if (remove && !(await confirmDelete(m))) return;
    setBusy(true);
    setError("");
    try {
      await api(`/admin/movies/${m.id}`, token, {
        method: remove ? "DELETE" : "PATCH",
        ...(!remove
          ? { body: JSON.stringify({ published: !m.published }) }
          : {}),
      });
      if (editing === m.id) resetEditor();
      if (remove && movies.length === 1 && page > 1) setPage(page - 1);
      else setRevision((r) => r + 1);
      setMessage(remove ? "Movie deleted." : "Publication updated.");
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  }

  const value = useMemo<StudioContextValue>(
    () => ({
      token,
      email,
      password,
      setEmail,
      setPassword,
      login,
      logout,
      menuOpen,
      setMenuOpen,
      busy,
      loading,
      error,
      message,
      setMessage,
      movies,
      genres,
      dashboard,
      page,
      last,
      setPage,
      filters,
      filter: (key, v) => setFilters((f) => ({ ...f, [key]: v })),
      applyFilters: () => {
        setPage(1);
        setQuery(
          new URLSearchParams(
            Object.entries(filters).filter(([, v]) => v),
          ).toString(),
        );
      },
      draft,
      editing,
      fieldErrors,
      field,
      source,
      save,
      clearEditor,
      edit,
      loadMovie,
      startCreate,
      mutate,
      dirty,
      prepareLeave,
      refresh: () => setRevision((r) => r + 1),
    }),
    // Intentional broad dependency set for context value freshness
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      token,
      email,
      password,
      menuOpen,
      busy,
      loading,
      error,
      message,
      movies,
      genres,
      dashboard,
      page,
      last,
      filters,
      draft,
      editing,
      fieldErrors,
      dirty,
      clean,
      query,
      revision,
      loadMovie,
    ],
  );

  return (
    <StudioContext.Provider value={value}>
      {children}
      {confirmation && (
        <Confirmation
          title={`Delete “${confirmation.title}”?`}
          description="This permanently removes this movie and its linked sources. This action cannot be undone."
          onClose={closeConfirmation}
        />
      )}
    </StudioContext.Provider>
  );
}
