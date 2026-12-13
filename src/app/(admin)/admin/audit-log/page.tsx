import { connectDB } from "@/lib/db";
import { AuditLog } from "@/lib/models";

export default async function AdminAuditLogPage() {
  let logs: Array<{
    _id: { toString(): string };
    action: string;
    actorEmail: string;
    targetType: string;
    targetId: string;
    createdAt: Date;
  }> = [];

  if (process.env.MONGODB_URI) {
    await connectDB();
    logs = await AuditLog.find().sort({ createdAt: -1 }).limit(50).lean();
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-bold text-foreground">
        Audit Log
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Immutable record of every administrative action.
      </p>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-white/10 bg-card">
        {logs.length === 0 ? (
          <div className="p-8 text-sm text-muted-foreground">
            No audit events recorded yet.
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 font-mono uppercase text-muted-foreground">
                <th className="p-4">Action</th>
                <th className="p-4">Actor</th>
                <th className="p-4">Target</th>
                <th className="p-4">Time</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr
                  key={log._id.toString()}
                  className="border-b border-white/10 last:border-b-0"
                >
                  <td className="p-4 font-mono font-bold text-primary">
                    {log.action}
                  </td>
                  <td className="p-4 text-foreground">{log.actorEmail}</td>
                  <td className="p-4 font-mono text-muted-foreground">
                    {log.targetType} ({log.targetId.slice(-6)})
                  </td>
                  <td className="p-4 font-mono text-muted-foreground">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
