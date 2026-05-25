import { createFileRoute, Link } from "@tanstack/react-router";
import { Package, AlertTriangle, Clock, CheckCircle2, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useInventory, statusOf, daysUntil } from "@/lib/inventory-store";
import { StatusBadge } from "@/components/StatusBadge";
import { AddDonationDialog } from "@/components/AddDonationDialog";

export const Route = createFileRoute("/")({
  component: Dashboard,
});

function Dashboard() {
  const items = useInventory();
  const total = items.length;
  const red = items.filter((i) => { const s = statusOf(i); return s === "red" || s === "expired"; }).length;
  const yellow = items.filter((i) => statusOf(i) === "yellow").length;
  const green = items.filter((i) => statusOf(i) === "green").length;

  const urgentList = [...items]
    .filter((i) => { const s = statusOf(i); return s === "red" || s === "expired"; })
    .sort((a, b) => daysUntil(a.expiration) - daysUntil(b.expiration))
    .slice(0, 5);

  const recent = [...items]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Visão Geral</p>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Acompanhe o estoque e priorize a distribuição.</p>
        </div>
        <AddDonationDialog />
      </header>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Metric icon={Package} label="Itens cadastrados" value={total} tone="primary" />
        <Metric icon={AlertTriangle} label="Urgentes (≤ 5 dias)" value={red} tone="danger" />
        <Metric icon={Clock} label="Atenção (6–15 dias)" value={yellow} tone="warning" />
        <Metric icon={CheckCircle2} label="Seguros (> 15 dias)" value={green} tone="success" />
      </section>

      <section className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-danger/30">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-danger" />
                Distribuir hoje
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Top 5 itens mais próximos do vencimento.
              </p>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link to="/alertas">Ver todos <ArrowRight className="h-4 w-4 ml-1" /></Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-2">
            {urgentList.length === 0 && (
              <p className="text-sm text-muted-foreground py-6 text-center">Nada urgente. Bom trabalho! 🌱</p>
            )}
            {urgentList.map((i) => (
              <div key={i.id} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card p-3">
                <div className="min-w-0">
                  <div className="font-medium truncate">{i.name}</div>
                  <div className="text-xs text-muted-foreground truncate">{i.quantity} · {i.category}</div>
                </div>
                <StatusBadge status={statusOf(i)} days={daysUntil(i.expiration)} />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Atividade recente</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">Últimas doações registradas.</p>
          </CardHeader>
          <CardContent className="space-y-3">
            {recent.map((i) => (
              <div key={i.id} className="flex items-start gap-3">
                <div className="h-2 w-2 mt-2 rounded-full bg-primary" />
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate">{i.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {i.quantity}{i.donor ? ` · ${i.donor}` : ""}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof Package;
  label: string;
  value: number;
  tone: "primary" | "danger" | "warning" | "success";
}) {
  const tones = {
    primary: "bg-primary/10 text-primary",
    danger: "bg-danger/10 text-danger",
    warning: "bg-warning/20 text-warning-foreground",
    success: "bg-success/15 text-success",
  };
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <div className={`h-10 w-10 rounded-xl grid place-items-center ${tones[tone]}`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-4">
          <div className="text-3xl font-bold tracking-tight">{value}</div>
          <div className="text-sm text-muted-foreground mt-1">{label}</div>
        </div>
      </CardContent>
    </Card>
  );
}
