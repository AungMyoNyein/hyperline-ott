"use client";
import AuditScreen from "../components/audit-screen";
import { useStudio } from "../studio-provider";

export default function ActivityPage() {
  const { token, dashboard } = useStudio();
  if (!token) return null;

  return (
    <>
      <AuditScreen token={token} />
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
        </section>
      )}
    </>
  );
}
