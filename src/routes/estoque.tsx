import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useInventory, statusOf, daysUntil, distributeItem, CATEGORIES, type Status } from "@/lib/inventory-store";
import { StatusBadge } from "@/components/StatusBadge";
import { AddDonationDialog } from "@/components/AddDonationDialog";
import { toast } from "sonner";

export const Route = createFileRoute("/estoque")({
  component: EstoquePage,
  head: () => ({ meta: [{ title: "Estoque · DATA CERTA" }] }),
});

function EstoquePage() {
  const items = useInventory();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<Status | "all">("all");
  const [cat, setCat] = useState<string>("all");
  const [sort, setSort] = useState<"exp-asc" | "exp-desc" | "name">("exp-asc");

  const filtered = useMemo(() => {
    let r = items.filter((i) => {
      if (q && !i.name.toLowerCase().includes(q.toLowerCase())) return false;
      if (status !== "all") {
        const s = statusOf(i);
        if (status === "red" && !(s === "red" || s === "expired")) return false;
        if (status !== "red" && s !== status) return false;
      }
      if (cat !== "all" && i.category !== cat) return false;
      return true;
    });
    r = [...r].sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      const d = daysUntil(a.expiration) - daysUntil(b.expiration);
      return sort === "exp-asc" ? d : -d;
    });
    return r;
  }, [items, q, status, cat, sort]);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Gerenciamento</p>
          <h1 className="text-3xl font-bold tracking-tight">Estoque</h1>
          <p className="text-muted-foreground mt-1">{filtered.length} de {items.length} itens</p>
        </div>
        <AddDonationDialog />
      </header>

      <Card>
        <CardContent className="p-4 flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar alimento…" className="pl-9" />
          </div>
          <Select value={status} onValueChange={(v) => setStatus(v as Status | "all")}>
            <SelectTrigger className="w-[160px]"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos status</SelectItem>
              <SelectItem value="red">🔴 Urgente</SelectItem>
              <SelectItem value="yellow">🟡 Atenção</SelectItem>
              <SelectItem value="green">🟢 Seguro</SelectItem>
            </SelectContent>
          </Select>
          <Select value={cat} onValueChange={setCat}>
            <SelectTrigger className="w-[180px]"><SelectValue placeholder="Categoria" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas categorias</SelectItem>
              {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={(v) => setSort(v as typeof sort)}>
            <SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="exp-asc">Vencimento ↑</SelectItem>
              <SelectItem value="exp-desc">Vencimento ↓</SelectItem>
              <SelectItem value="name">Nome A–Z</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Table for md+ */}
      <div className="hidden md:block">
        <Card>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead className="border-b border-border text-left text-muted-foreground">
                <tr>
                  <th className="p-3 font-medium">Alimento</th>
                  <th className="p-3 font-medium">Categoria</th>
                  <th className="p-3 font-medium">Quantidade</th>
                  <th className="p-3 font-medium">Vencimento</th>
                  <th className="p-3 font-medium">Status</th>
                  <th className="p-3 font-medium text-right">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((i) => {
                  const s = statusOf(i);
                  const d = daysUntil(i.expiration);
                  return (
                    <tr key={i.id} className={`border-b border-border last:border-0 hover:bg-muted/40 ${s === "red" || s === "expired" ? "bg-danger/5" : ""}`}>
                      <td className="p-3">
                        <div className="font-medium">{i.name}</div>
                        {i.donor && <div className="text-xs text-muted-foreground">Doador: {i.donor}</div>}
                      </td>
                      <td className="p-3 text-muted-foreground">{i.category}</td>
                      <td className="p-3">{i.quantity}</td>
                      <td className="p-3 text-muted-foreground">{formatDate(i.expiration)}</td>
                      <td className="p-3"><StatusBadge status={s} days={d} /></td>
                      <td className="p-3 text-right">
                        <Button variant="ghost" size="sm" onClick={() => { distributeItem(i.id); toast.success(`"${i.name}" marcado como distribuído`); }} className="gap-1.5">
                          <Trash2 className="h-4 w-4" /> Distribuir
                        </Button>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr><td colSpan={6} className="p-10 text-center text-muted-foreground">Nenhum item encontrado.</td></tr>
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>

      {/* Cards for mobile */}
      <div className="md:hidden grid gap-3">
        {filtered.map((i) => {
          const s = statusOf(i);
          return (
            <Card key={i.id} className={s === "red" || s === "expired" ? "border-danger/40" : s === "yellow" ? "border-warning/40" : "border-success/30"}>
              <CardContent className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold">{i.name}</div>
                    <div className="text-xs text-muted-foreground">{i.category} · {i.quantity}</div>
                  </div>
                  <StatusBadge status={s} days={daysUntil(i.expiration)} />
                </div>
                <div className="text-xs text-muted-foreground">Vence em {formatDate(i.expiration)}{i.donor ? ` · ${i.donor}` : ""}</div>
                <Button variant="outline" size="sm" className="w-full gap-1.5" onClick={() => { distributeItem(i.id); toast.success(`"${i.name}" distribuído`); }}>
                  <Trash2 className="h-4 w-4" /> Marcar como distribuído
                </Button>
              </CardContent>
            </Card>
          );
        })}
        {filtered.length === 0 && <p className="text-center text-muted-foreground py-10">Nenhum item encontrado.</p>}
      </div>
    </div>
  );
}

function formatDate(iso: string) {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}