const auditLogEntries = [
  "User 12 logged in from 192.168.1.10",
  "User 44 changed password",
  "Admin 1 exported report",
  "User 12 requested data export",
  "System scheduled maintenance"
];

export function issue5FindLogMatches(pattern: string): string[] {
  const regex = new RegExp(pattern);
  return auditLogEntries.filter(entry => regex.test(entry));
}
