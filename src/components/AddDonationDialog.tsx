import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { addItem, CATEGORIES, type FoodCategory } from "@/lib/inventory-store";
import { toast } from "sonner";

export function AddDonationDialog() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<FoodCategory>("Cesta Básica");
  const [quantity, setQuantity] = useState("");
  const [expiration, setExpiration] = useState("");
  const [donor, setDonor] = useState("");

  function reset() {
    setName(""); setQuantity(""); setExpiration(""); setDonor(""); setCategory("Cesta Básica");
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !quantity || !expiration) return;
    addItem({ name, category, quantity, expiration, donor: donor || undefined });
    toast.success("Doação registrada com sucesso!");
    reset();
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" /> Nova Doação
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Registrar nova doação</DialogTitle>
          <DialogDescription>
            Preencha as informações do alimento recebido.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome do Alimento</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Arroz 1kg" required />
          </div>
          <div className="space-y-2">
            <Label>Categoria</Label>
            <Select value={category} onValueChange={(v) => setCategory(v as FoodCategory)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="qty">Quantidade / Peso</Label>
              <Input id="qty" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="Ex: 10 pacotes" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="exp">Data de Vencimento</Label>
              <Input id="exp" type="date" value={expiration} onChange={(e) => setExpiration(e.target.value)} required />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="donor">Doador (opcional)</Label>
            <Input id="donor" value={donor} onChange={(e) => setDonor(e.target.value)} placeholder="Nome do doador" />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button type="submit">Registrar</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}