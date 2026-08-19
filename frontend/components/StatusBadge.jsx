import { Badge } from "./ui/badge";

export function StatusBadge({ status }) {
  const labels = { PAID: "Paid", UNPAID: "Unpaid", CANCELLED: "Cancelled" };
  return <Badge variant="outline" className={`status-badge status-${status.toLowerCase()}`}>{labels[status] || status}</Badge>;
}
