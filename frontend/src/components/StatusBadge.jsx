import { Badge } from "@/components/ui/badge";

const statusVariant = {
  NEW: "info",
  CONTACTED: "neutral",
  NEGOTIATION: "warning",
  QUOTATION_SENT: "info",
  WON: "success",
  LOST: "destructive",
};

export default function StatusBadge({ status, children }) {
  return (
    <Badge variant={statusVariant[status] || "neutral"}>
      {children || status?.replaceAll("_", " ")}
    </Badge>
  );
}

