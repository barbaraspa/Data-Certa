import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, Clock, CheckCircle2, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useInventory, statusOf, daysUntil, distributeItem, type Status } from "@/lib/inventory-store";
import { StatusBadge } from "@/components/StatusBadge";
import { toast } from "sonner";

export const Route = createFileRoute("/alertas")({
  component: AlertasPage,
  head: () => ({ meta: [{ title: "Alertas · DATA CERTA" }] }),
});

function AlertasPage() {
  const items = useInventory();
  const grouped: Record<Exclude<Status, "expired"> | "expired", typeof items> = {
    expired: [], red: [], yellow: [], green: [],
  };
  for (const i of items) grouped[statusOf(i)].push(i);
  for (const k of Object.keys(grouped) as Status[]) {
    grouped[k].sort((a, b) => daysUntil(a.expiration) - daysUntil(b.expiration));
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm text-muted-foreground">Prioridades</p>
        <h1 className="text-3xl font-bold tracking-tight">Alertas</h1>
        <p className="text-muted-foreground mt-1">Itens agrupados por urgência de distribuição.</p>
      </header>

      <Section title="Vencidos" desc="Não distribuir — verificar descarte" icon={AlertTriangle} tone="danger" list={grouped.expired} />
      <Section title="Urgente — distribuir hoje" desc="5 dias ou menos" icon={AlertTriangle} tone="danger" list={grouped.red} />
      <Section title="Atenção" desc="Entre 6 e 15 dias" icon={Clock} tone="warning" list={grouped.yellow} />
      <Section title="Seguros" desc="Mais de 15 dias" icon={CheckCircle2} tone="success" list={grouped.green} />
    </div>
  );
}

function Section({
  title, desc, icon: Icon, tone, list,
}: {
  title: string; desc: string; icon: typeof AlertTriangle;
  tone: "danger" | "warning" | "success";
  list: ReturnType<typeof useInventory>;
}) {
  const toneCls = {
    danger: "text-danger",
    warning: "text-warning-foreground",
    success: "text-success",
  }[tone];
  if (list.length === 0) return null;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Icon className={`h-5 w-5 ${toneCls}`} /> {title}
          <span className="ml-2 text-sm font-normal text-muted-foreground">({list.length})</span>
        </CardTitle>
        <p className="text-sm text-muted-foreground">{desc}</p>
      </CardHeader>
      <CardContent className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {list.map((i) => (
          <div key={i.id} className="rounded-lg border border-border p-3 space-y-2 bg-card">
            <div className="flex justify-between items-start gap-2">
              <div className="min-w-0">
                <div className="font-medium truncate">{i.name}</div>
                <div className="text-xs text-muted-foreground truncate">{i.category} · {i.quantity}</div>
              </div>
              <StatusBadge status={statusOf(i)} days={daysUntil(i.expiration)} />
            </div>
            <Button variant="outline" size="sm" className="w-full gap-1.5" onClick={() => { distributeItem(i.id); toast.success(`"${i.name}" distribuído`); }}>
              <Trash2 className="h-4 w-4" /> Distribuir
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}