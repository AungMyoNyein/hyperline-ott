"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  api,
  ContinueWatchingItem,
  errorText,
  Movie,
  Genre,
  Series,
} from "../lib/api";
import { ContinueWatchingRow, MovieRow, SeriesRow } from "./cards";
import { useSession } from "./session";
import Artwork from "./components/artwork";
import { EmptyState, ErrorState, Skeleton } from "./components/ui";
import { contentLang } from "./components/content-language";

type Home = {
  hero: Movie | null;
  section_order?: string[];
  genres?: Genre[];
  featured: Movie[];
  trending: Movie[];
  latest: Movie[];
  series?: Series[];
  continue_watching: ContinueWatchingItem[];
};

const DEFAULT_ORDER = [
  "continue",
  "trending",
  "latest",
  "genres",
  "series",
  "vertical",
  "featured",
];

function withoutSeen(movies: Movie[], seen: Set<number>) {
  return movies.filter((movie) => !seen.has(movie.id));
}

export default function HomePage() {
  const { token } = useSession();
  const [data, setData] = useState<Home | null>(null);
  const [vertical, setVertical] = useState<Series[]>([]);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const c = new AbortController();
    setError("");
    setData(null);
    Promise.all([
      api<{ data: Home }>("/home", token, { signal: c.signal }),
      api<{ data: Series[] }>("/series?category=vertical&per_page=12", "", {
        signal: c.signal,
      }),
    ])
      .then(([home, dramas]) => {
        setData(home.data);
        setVertical(dramas.data.filter((s) => s.category === "vertical"));
      })
      .catch((e) => {
        if (!c.signal.aborted) setError(errorText(e));
      });
    return () => c.abort();
  }, [token, revision]);

  const configuredHero = data?.hero?.published !== false ? data?.hero : null;
  // Soft-promote a real published rail title when Spotlight is unset — never invent metadata.
  const spotlight = useMemo(() => {
    if (!data) return null;
    if (configuredHero) return configuredHero;
    return (
      data.featured.find((m) => m.published !== false) ||
      data.trending.find((m) => m.published !== false) ||
      data.latest.find((m) => m.published !== false) ||
      null
    );
  }, [configuredHero, data]);
  const softPromoted = !!spotlight && !configuredHero;

  return (
    <main className="home-page">
      {error ? (
        <ErrorState message={error} retry={() => setRevision((r) => r + 1)} />
      ) : !data ? (
        <Skeleton hero label="Loading your next story…" />
      ) : (
        <>
          <section
            className={`hero${spotlight ? "" : " hero-brand"}${softPromoted ? " hero-soft" : ""}`}
          >
            {spotlight ? (
              <div className="hero-art">
                <Artwork
                  src={spotlight.backdrop_url || spotlight.poster_url}
                  title={spotlight.title}
                  shape="landscape"
                  priority
                />
              </div>
            ) : (
              <div className="hero-emblem" aria-hidden="true">
                H<span>╱</span>L
              </div>
            )}
            <div className="hero-inner">
              <p className="eyebrow">
                <span className="red-dash" />{" "}
                {configuredHero
                  ? "SPOTLIGHT"
                  : softPromoted
                    ? "TRENDING NOW"
                    : "HYPERLINE"}
              </p>
              <h1 lang={contentLang(spotlight?.title)}>
                {spotlight?.title || "Stories that stay with you."}
              </h1>
              {spotlight && (
                <p className="hero-meta">
                  {[
                    spotlight.release_year,
                    spotlight.duration_minutes
                      ? `${spotlight.duration_minutes} min`
                      : null,
                    ...(spotlight.genres || []).map((g) => g.name),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}
              {(spotlight?.synopsis || !spotlight) && (
                <p
                  className="hero-synopsis"
                  lang={contentLang(spotlight?.synopsis)}
                >
                  {spotlight?.synopsis ||
                    "Movies and series curated for HyperLine."}
                </p>
              )}
              <div className="hero-actions">
                {spotlight?.playable ? (
                  <Link className="button" href={`/watch?id=${spotlight.id}`}>
                    <span aria-hidden="true">▶</span> Watch now
                  </Link>
                ) : null}
                <Link
                  className={`button${spotlight?.playable ? " secondary glass" : ""}`}
                  href={
                    spotlight
                      ? `/movies/${encodeURIComponent(spotlight.slug)}`
                      : "/movies"
                  }
                >
                  {spotlight ? "Details" : "Explore movies"}
                </Link>
              </div>
            </div>
          </section>

          {(() => {
            const order = data.section_order || DEFAULT_ORDER;
            const seen = new Set<number>();
            if (spotlight) seen.add(spotlight.id);

            return order.map((section) => {
              if (section === "continue") {
                if (token && data.continue_watching.length) {
                  return (
                    <ContinueWatchingRow
                      key={section}
                      items={data.continue_watching}
                    />
                  );
                }
                if (token) {
                  return (
                    <section
                      key={section}
                      className="home-empty-cue"
                      aria-label="Continue watching"
                    >
                      <EmptyState title="Nothing to resume yet.">
                        Start a title and your progress will appear here.
                        <div className="home-empty-actions">
                          <Link className="button secondary" href="/movies">
                            Browse movies
                          </Link>
                        </div>
                      </EmptyState>
                    </section>
                  );
                }
                return null;
              }

              if (section === "genres") {
                const genres = (data.genres || []).filter(
                  (g) => !!g.movies_count,
                );
                if (!genres.length) return null;
                return (
                  <section
                    key={section}
                    className="genre-discovery"
                    aria-label="Movies by genre"
                  >
                    <h2>Movies by genre</h2>
                    <div className="genre-links">
                      {genres.map((g) => (
                        <Link
                          key={g.id}
                          className="button secondary"
                          href={`/movies?genre=${encodeURIComponent(g.slug)}`}
                        >
                          {g.name}
                          {g.name_my && (
                            <span lang="my"> · {g.name_my}</span>
                          )}{" "}
                          <span className="muted">({g.movies_count})</span>
                        </Link>
                      ))}
                    </div>
                  </section>
                );
              }

              if (section === "series") {
                const series = (data.series || []).filter(
                  (s) => s.category !== "vertical",
                );
                return series.length ? (
                  <SeriesRow
                    key={section}
                    title="Discover series"
                    series={series}
                  />
                ) : null;
              }

              if (section === "vertical") {
                return vertical.length ? (
                  <SeriesRow
                    key={section}
                    title="Vertical dramas"
                    series={vertical}
                  />
                ) : null;
              }

              const titles: Record<string, string> = {
                trending: "Trending now",
                latest: "Latest movies",
                featured: "Featured movies",
              };
              const source =
                section === "trending"
                  ? data.trending
                  : section === "latest"
                    ? data.latest
                    : section === "featured"
                      ? data.featured
                      : null;
              if (!source || !titles[section]) return null;
              const movies = withoutSeen(source, seen);
              movies.forEach((m) => seen.add(m.id));
              if (!movies.length) return null;
              return (
                <MovieRow
                  key={section}
                  title={titles[section]}
                  movies={movies}
                />
              );
            });
          })()}
        </>
      )}
    </main>
  );
}
