"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MouseEvent, ReactNode } from "react";
import { useStudio } from "./studio-provider";

const NAV: { href: string; label: string; icon: string; match?: string }[] = [
  { href: "/", label: "Dashboard", icon: "◫" },
  { href: "/movies", label: "Movies", icon: "▣", match: "/movies" },
  { href: "/series", label: "Series & episodes", icon: "▤" },
  { href: "/genres", label: "Genres", icon: "◇" },
  { href: "/homepage", label: "Homepage", icon: "⌂" },
  { href: "/artwork", label: "Artwork", icon: "▧" },
  { href: "/sources", label: "Video Sources", icon: "▷" },
  { href: "/qa", label: "Content QA", icon: "✓" },
  { href: "/activity", label: "Audit & activity", icon: "◷" },
];

const HEADINGS: Record<
  string,
  { title: string; blurb: string; create?: boolean }
> = {
  "/": {
    title: "A bigger picture.",
    blurb: "Every story starts here. Make the next one count.",
    create: true,
  },
  "/movies": {
    title: "Movie collection",
    blurb: "Manage artwork, sources and publication in one place.",
    create: true,
  },
  "/movies/new": {
    title: "Create movie",
    blurb: "Prepare artwork, check sources and publish when you’re ready.",
  },
  "/series": {
    title: "Series & episodes",
    blurb: "Build stories, season by season.",
  },
  "/genres": {
    title: "Genre collection",
    blurb: "Manage bilingual genres and content assignments.",
  },
  "/homepage": {
    title: "Homepage layout",
    blurb: "Order the rows viewers see first.",
  },
  "/artwork": {
    title: "Artwork library",
    blurb: "Review posters and backdrops across your catalog.",
  },
  "/sources": {
    title: "Video source review",
    blurb: "Confirm playback sources before you publish.",
  },
  "/qa": {
    title: "Content quality review",
    blurb: "Spot readiness gaps before titles go live.",
  },
  "/activity": {
    title: "Workspace activity",
    blurb: "A record of changes across your catalog.",
  },
};

function headingFor(pathname: string) {
  if (pathname.startsWith("/movies/") && pathname !== "/movies/new") {
    return {
      title: "Edit movie",
      blurb: "Update artwork, sources and publication for this title.",
    };
  }
  return (
    HEADINGS[pathname] || {
      title: "Content studio",
      blurb: "Your content, in focus.",
    }
  );
}

function isCurrent(pathname: string, href: string, match?: string) {
  if (match) return pathname === match || pathname.startsWith(match + "/");
  return pathname === href;
}

export default function StudioShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const {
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
    error,
    message,
    setMessage,
    prepareLeave,
    startCreate,
  } = useStudio();
  const heading = headingFor(pathname);

  function onNav(e: MouseEvent<HTMLAnchorElement>) {
    if (!prepareLeave()) {
      e.preventDefault();
      return;
    }
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  return (
    <div className={`studio-shell${token ? " authenticated" : ""}`}>
      <a className="skip-link" href="#studio-main">
        Skip to content
      </a>
      {token && (
        <aside className={`studio-sidebar${menuOpen ? " is-open" : ""}`}>
          <Link className="studio-brand" href="/" onClick={onNav}>
            <img src="/hl-logo.png" alt="" width="44" height="44" />
            <span>
              HYPERLINE<small>CONTENT STUDIO</small>
            </span>
          </Link>
          <p className="nav-caption">WORKSPACE</p>
          <nav aria-label="Studio navigation">
            {NAV.map(({ href, label, icon, match }) => {
              const current = isCurrent(pathname, href, match);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={current ? "page" : undefined}
                  onClick={onNav}
                >
                  <span aria-hidden="true">{icon}</span>
                  {label}
                  {current && <i aria-hidden="true" />}
                </Link>
              );
            })}
          </nav>
          <div className="sidebar-note">
            <span className="studio-dot" />
            Your content, in focus.<p>Manage stories. Shape the experience.</p>
          </div>
        </aside>
      )}
      <main id="studio-main" className={token ? "studio-main" : "studio-login"}>
        <header className="studio-header">
          <img src="/hl-logo.png" width="54" height="54" alt="HyperLine" />
          <div>
            <p className="eyebrow">HYPERLINE</p>
            <h1>Content studio</h1>
          </div>
          {token && (
            <button
              className="mobile-menu secondary"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? "Close menu" : "Menu"}
            </button>
          )}
          {token && (
            <button
              className="secondary sign-out"
              disabled={busy}
              onClick={logout}
            >
              Sign out
            </button>
          )}
        </header>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {message && (
          <div className="toast" role="status">
            <span>{message}</span>
            <button
              className="toast-dismiss"
              aria-label="Dismiss notification"
              onClick={() => setMessage("")}
            >
              ×
            </button>
          </div>
        )}
        {!token ? (
          <div className="login-composition">
            <div className="login-story">
              <p className="eyebrow">THE OTHER SIDE OF THE STORY</p>
              <h2>
                Great stories.
                <br />
                Beautifully managed.
              </h2>
              <p className="muted">
                Your workspace for cinema, series and everything that comes
                next.
              </p>
              <span className="login-monogram" aria-hidden="true">
                H<span>╱</span>L
              </span>
            </div>
            <form className="login-form" onSubmit={login}>
              <p className="eyebrow">WELCOME BACK</p>
              <h2>Administrator sign in</h2>
              <p className="muted">Sign in to your content workspace.</p>
              <label>
                Email
                <input
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </label>
              <button disabled={busy}>
                {busy ? "Signing in…" : "Sign in"}
              </button>
              <p className="muted">
                Your session has a server-enforced expiry and stays only in this
                tab.
              </p>
            </form>
          </div>
        ) : (
          <>
            <div className="workspace-heading">
              <div>
                <p className="eyebrow">YOUR CONTENT WORKSPACE</p>
                <h2>{heading.title}</h2>
                <p className="muted">{heading.blurb}</p>
              </div>
              {heading.create && (
                <button type="button" onClick={startCreate}>
                  + Create movie
                </button>
              )}
            </div>
            {children}
          </>
        )}
        <footer className="studio-footer">
          HyperLine Content Studio{" "}
          <span>Thoughtfully made for your stories.</span>
        </footer>
      </main>
    </div>
  );
}
