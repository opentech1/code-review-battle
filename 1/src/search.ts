const auditTrail = [
  "user=1 event=login source=10.0.0.2",
  "user=2 event=export scope=customers",
  "user=3 event=password_reset",
  "user=1 event=download scope=full",
  "system event=daily_summary"
];

export function searchAuditLogs(pattern: string) {
  const regex = new RegExp(pattern);
  return auditTrail.filter(entry => regex.test(entry));
}
