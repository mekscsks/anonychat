"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { getAllUsers, getAllReports, banUser, unbanUser } from "@/services/admin";
import type { AppUser, Report } from "@/types";

const ADMIN_UID = process.env.NEXT_PUBLIC_ADMIN_UID;

export default function AdminPage() {
  const { user, loading } = useAuth();
  const [tab, setTab] = useState<"users" | "reports">("users");
  const [users, setUsers] = useState<AppUser[]>([]);
  const [reports, setReports] = useState<(Report & { id: string })[]>([]);
  const [fetching, setFetching] = useState(true);

  const isAdmin = !loading && user?.uid === ADMIN_UID;

  useEffect(() => {
    if (!isAdmin) return;
    setFetching(true);
    Promise.all([getAllUsers(), getAllReports()]).then(([u, r]) => {
      setUsers(u);
      setReports(r);
      setFetching(false);
    });
  }, [isAdmin]);

  const handleBan = async (uid: string, isBanned: boolean) => {
    await (isBanned ? unbanUser(uid) : banUser(uid));
    setUsers((prev) =>
      prev.map((u) => (u.uid === uid ? { ...u, isBanned: !isBanned } : u))
    );
  };

  if (loading) return <div className="flex items-center justify-center min-h-screen text-text-secondary">Loading...</div>;

  if (!isAdmin)
    return (
      <div className="flex items-center justify-center min-h-screen text-text-secondary">
        Access denied.
      </div>
    );

  return (
    <main className="max-w-4xl mx-auto px-6 py-10">
      <h1 className="text-2xl font-bold text-text-primary font-mono mb-6">
        superadmin <span className="text-accent">panel</span>
      </h1>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-border">
        {(["users", "reports"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium capitalize transition-colors ${
              tab === t
                ? "text-accent border-b-2 border-accent"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            {t} {t === "users" ? `(${users.length})` : `(${reports.length})`}
          </button>
        ))}
      </div>

      {fetching ? (
        <p className="text-text-secondary text-sm">Fetching data...</p>
      ) : tab === "users" ? (
        <div className="space-y-2">
          {users.map((u) => (
            <div
              key={u.uid}
              className="flex items-center justify-between px-4 py-3 rounded-xl bg-surface-2 border border-border"
            >
              <div>
                <p className="text-sm font-mono text-text-primary">{u.alias}</p>
                <p className="text-xs text-text-dim">{u.uid}</p>
                <p className="text-xs text-text-secondary mt-0.5">
                  Status: <span className="text-accent">{u.status}</span>
                  {u.isBanned && (
                    <span className="ml-2 text-red-400 font-semibold">BANNED</span>
                  )}
                </p>
              </div>
              <button
                onClick={() => handleBan(u.uid, u.isBanned)}
                className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                  u.isBanned
                    ? "bg-green-500/10 text-green-400 hover:bg-green-500/20"
                    : "bg-red-500/10 text-red-400 hover:bg-red-500/20"
                }`}
              >
                {u.isBanned ? "Unban" : "Ban"}
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {reports.map((r) => (
            <div
              key={r.id}
              className="px-4 py-3 rounded-xl bg-surface-2 border border-border"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-mono text-accent capitalize">{r.reason.replace("_", " ")}</span>
                <span className="text-xs text-text-dim">
                  {r.createdAt?.toDate?.().toLocaleDateString()}
                </span>
              </div>
              <p className="text-xs text-text-secondary">
                Reporter: <span className="font-mono text-text-primary">{r.reporterId}</span>
              </p>
              <p className="text-xs text-text-secondary">
                Reported: <span className="font-mono text-text-primary">{r.reportedUserId}</span>
              </p>
              {r.details && (
                <p className="text-xs text-text-dim mt-1 italic">"{r.details}"</p>
              )}
              <button
                onClick={() => handleBan(r.reportedUserId, false)}
                className="mt-2 text-xs px-3 py-1 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
              >
                Ban reported user
              </button>
            </div>
          ))}
          {reports.length === 0 && (
            <p className="text-text-secondary text-sm">No reports yet.</p>
          )}
        </div>
      )}
    </main>
  );
}
