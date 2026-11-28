"use client";
import Link from "next/link";
import { MouseEvent } from "react";
import { useStudio } from "./studio-provider";

export default function OverviewPage() {
  const { loading, dashboard, token, prepareLeave, startCreate } = useStudio();

  function onNav(e: MouseEvent<HTMLAnchorElement>) {
    if (!prepareLeave()) e.preventDefault();
  }

  if (!token) return null;

  return (
    <>
      {loading && !dashboard && (
        <div className="stats" role="status" aria-label="Loading dashboard">
          {[1, 2, 3, 4].map((n) => (
            <div className="stat-skeleton" key={n} />
          ))}
        </div>
      )}
      {dashboard && (
        <section aria-label="Dashboard" className="stats">
          {Object.entries(dashboard.movies).map(([label, count]) => (
            <article key={label}>
              <strong>{count}</strong>
              <span>{label} movies</span>
            </article>
          ))}
          <article>
            <strong>{dashboard.viewers.playback_sessions_24h}</strong>
            <span>plays in 24 hours</span>
          </article>
        </section>
      )}
      <div className="studio-panels">
        <section className="workspace-card">
          <p className="eyebrow">CURATE YOUR COLLECTION</p>
          <h3>Bring your next story to the screen.</h3>
          <p className="muted">
            Prepare artwork, check sources and publish when you’re ready.
          </p>
          <div className="quick-actions">
            <Link
              className="secondary button-link"
              href="/movies"
              onClick={onNav}
            >
              Manage movies ↗
            </Link>
            <Link
              className="secondary button-link"
              href="/series"
              onClick={onNav}
            >
              Manage series ↗
            </Link>
            <Link
              className="secondary button-link"
              href="/homepage"
              onClick={onNav}
            >
              Homepage layout ↗
            </Link>
            <button type="button" className="secondary" onClick={startCreate}>
              + Create movie
            </button>
          </div>
        </section>
        {dashboard && dashboard.genres === 0 ? (
          <section className="workspace-card" aria-label="Genre setup guidance">
            <p className="eyebrow">GETTING STARTED</p>
            <h3>No genres yet</h3>
            <p className="muted">
              Create genres so viewers can discover your titles. Nothing is
              created automatically — set them up when you are ready.
            </p>
            <Link
              className="secondary button-link"
              href="/genres"
              onClick={onNav}
            >
              Set up genres ↗
            </Link>
          </section>
        ) : (
          dashboard && (
            <section className="workspace-card">
              <p className="eyebrow">CATALOG FOUNDATIONS</p>
              <h3>{dashboard.genres} available genres</h3>
              <p className="muted">
                Use existing genres to help viewers discover your titles.
              </p>
              <Link
                className="secondary button-link"
                href="/genres"
                onClick={onNav}
              >
                View genres ↗
              </Link>
            </section>
          )
        )}
        {dashboard && dashboard.movies.featured === 0 && (
          <section
            className="workspace-card"
            aria-label="Featured setup guidance"
          >
            <p className="eyebrow">HOMEPAGE SPOTLIGHT</p>
            <h3>No featured movies yet</h3>
            <p className="muted">
              Featured titles highlight your best stories. Open a movie and mark
              it featured when you choose — publication is never changed for
              you.
            </p>
            <Link
              className="secondary button-link"
              href="/movies"
              onClick={onNav}
            >
              Review movies ↗
            </Link>
          </section>
        )}
      </div>
      {dashboard && (
        <section>
          <h2>Recent activity</h2>
          {dashboard.recent_activity.length === 0 ? (
            <p className="muted">No recent activity yet.</p>
          ) : (
            dashboard.recent_activity.map((a) => (
              <p key={a.id}>
                {a.description || a.action}{" "}
                <time className="muted">
                  {new Date(a.created_at).toLocaleString(undefined, {
                    timeZoneName: "short",
                  })}
                </time>
              </p>
            ))
          )}
          <Link
            className="secondary button-link"
            href="/activity"
            onClick={onNav}
          >
            Full audit log ↗
          </Link>
        </section>
      )}
    </>
  );
}
