import { listAuditEntries } from "@/lib/commerce/repositories/audit";

export const dynamic = "force-dynamic";

export default function AdminAuditPage() {
  const entries = listAuditEntries(200);
  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow">Audit trail</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em]">
          Admin activity
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-muted">
          Recent privileged actions, newest first. Records store actor, action,
          entity and outcome without passwords, session tokens or full customer
          contact details.
        </p>
      </div>

      <div className="overflow-x-auto border border-line/70">
        <table className="w-full min-w-[820px] border-collapse text-left text-sm">
          <thead className="bg-surface/70 font-mono text-[0.66rem] uppercase tracking-[0.16em] text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Time</th>
              <th className="px-4 py-3 font-medium">Actor</th>
              <th className="px-4 py-3 font-medium">Action</th>
              <th className="px-4 py-3 font-medium">Entity</th>
              <th className="px-4 py-3 font-medium">Outcome</th>
              <th className="px-4 py-3 font-medium">Metadata</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/60">
            {entries.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm text-muted">
                  No audit entries yet.
                </td>
              </tr>
            ) : (
              entries.map((entry) => (
                <tr key={entry.id} data-audit-row={entry.id}>
                  <td className="px-4 py-3 font-mono text-[0.68rem] text-muted">{entry.at}</td>
                  <td className="px-4 py-3 text-foreground">{entry.actor}</td>
                  <td className="px-4 py-3 font-mono text-xs text-foreground">{entry.action}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted">
                    {entry.entityType}{entry.entityRef ? `:${entry.entityRef}` : ""}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        entry.outcome === "success"
                          ? "border border-emerald-400/40 px-2 py-0.5 font-mono text-[0.64rem] uppercase tracking-[0.14em] text-emerald-200"
                          : "border border-rose-400/40 px-2 py-0.5 font-mono text-[0.64rem] uppercase tracking-[0.14em] text-rose-200"
                      }
                    >
                      {entry.outcome}
                    </span>
                  </td>
                  <td className="max-w-xs break-words px-4 py-3 font-mono text-[0.66rem] text-muted">
                    {entry.metadata ? JSON.stringify(entry.metadata) : "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
