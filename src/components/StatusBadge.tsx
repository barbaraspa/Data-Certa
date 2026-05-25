import { cn } from "@/lib/utils";
import type { Status } from "@/lib/inventory-store";

const map: Record<Status, { label: string; cls: string }> = {
  green: { label: "Seguro", cls: "bg-success/15 text-success border-success/30" },
  yellow: { label: "Atenção", cls: "bg-warning/20 text-warning-foreground border-warning/40" },
  red: { label: "Urgente", cls: "bg-danger/15 text-danger border-danger/40" },
  expired: { label: "Vencido", cls: "bg-danger text-danger-foreground border-danger" },
};

export function StatusBadge({ status, days }: { status: Status; days: number }) {
  const m = map[status];
  const text =
    status === "expired"
      ? `Vencido há ${Math.abs(days)}d`
      : status === "red"
        ? days === 0
          ? "Vence hoje"
          : `${days}d restantes`
        : `${days}d restantes`;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        m.cls,
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          status === "green" && "bg-success",
          status === "yellow" && "bg-warning",
          (status === "red" || status === "expired") && "bg-danger animate-pulse",
        )}
      />
      {m.label} · {text}
    </span>
  );
}