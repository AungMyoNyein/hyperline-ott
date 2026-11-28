"use client";
import { useEffect } from "react";
import { useParams } from "next/navigation";
import MovieEditor from "../../components/movie-editor";
import { useStudio } from "../../studio-provider";

export default function EditMoviePage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const {
    token,
    draft,
    editing,
    busy,
    genres,
    fieldErrors,
    save,
    field,
    source,
    clearEditor,
    loadMovie,
  } = useStudio();

  useEffect(() => {
    if (!token || !Number.isFinite(id) || id <= 0) return;
    void loadMovie(id);
    // Route id only — avoid reloading when save() clears editing and remakes loadMovie.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, id]);

  if (!token) return null;

  return (
    <MovieEditor
      draft={draft}
      editing={editing}
      busy={busy}
      genres={genres}
      errors={fieldErrors}
      save={save}
      field={field}
      source={source}
      clear={clearEditor}
    />
  );
}
