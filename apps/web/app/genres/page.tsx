"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, errorText, Genre } from "../../lib/api";
import { EmptyState, ErrorState, Skeleton } from "../components/ui";
import { contentLang } from "../components/content-language";

export default function Genres() {
  const [genres, setGenres] = useState<Genre[] | null>(null);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const c = new AbortController();
    setError("");
    api<{ data: Genre[] }>("/genres", "", { signal: c.signal })
      .then((j) => setGenres(j.data))
      .catch((e) => {
        if (!c.signal.aborted) setError(errorText(e));
      });
    return () => c.abort();
  }, [revision]);
  return (
    <main>
      <div className="page-head">
        <p className="eyebrow">DISCOVER</p>
        <h1>Genres</h1>
        <p className="muted">
          Browse titles by category when genres are set up.
        </p>
      </div>
      {error ? (
        <ErrorState message={error} retry={() => setRevision((r) => r + 1)} />
      ) : !genres ? (
        <Skeleton />
      ) : genres.length ? (
        <div className="genre-grid">
          {genres.map((g, i) => (
            <Link
              className="genre-tile"
              style={{ "--genre-index": i % 4 } as React.CSSProperties}
              key={g.id}
              href={`/movies?genre=${encodeURIComponent(g.slug)}`}
            >
              <h2 lang={contentLang(g.name)}>{g.name}</h2>
              {g.name_my ? (
                <p className="muted" lang="my">
                  {g.name_my}
                </p>
              ) : null}
              <span aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState title="Genres are not configured yet.">
          <p>
            When editors add bilingual genres in Content Studio, they will
            appear here for discovery. Until then, browse the full catalog.
          </p>
          <div className="home-empty-actions">
            <Link className="button" href="/movies">
              Browse movies
            </Link>
            <Link className="button secondary" href="/series">
              Browse series
            </Link>
          </div>
        </EmptyState>
      )}
    </main>
  );
}
