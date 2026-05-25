import { useSyncExternalStore } from "react";

export type FoodCategory = "Cesta Básica" | "Perecíveis" | "Enlatados" | "Laticínios" | "Bebidas" | "Outros";

export type FoodItem = {
  id: string;
  name: string;
  category: FoodCategory;
  quantity: string;
  expiration: string; // ISO yyyy-mm-dd
  donor?: string;
  createdAt: string;
  distributed?: boolean;
  distributedAt?: string;
};

export type Status = "green" | "yellow" | "red" | "expired";

const KEY = "data-certa-inventory-v1";

function todayISO() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export function daysUntil(dateStr: string): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  const target = new Date(y, m - 1, d);
  target.setHours(0, 0, 0, 0);
  const diff = target.getTime() - todayISO().getTime();
  return Math.round(diff / (1000 * 60 * 60 * 24));
}

export function statusOf(item: FoodItem): Status {
  const d = daysUntil(item.expiration);
  if (d < 0) return "expired";
  if (d <= 5) return "red";
  if (d <= 15) return "yellow";
  return "green";
}

function offsetDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function seed(): FoodItem[] {
  const now = new Date().toISOString();
  const mk = (
    name: string,
    category: FoodCategory,
    quantity: string,
    days: number,
    donor?: string,
  ): FoodItem => ({
    id: crypto.randomUUID(),
    name,
    category,
    quantity,
    expiration: offsetDate(days),
    donor,
    createdAt: now,
  });
  return [
    mk("Arroz Branco 1kg", "Cesta Básica", "25 pacotes", 45, "Mercado Bom Preço"),
    mk("Feijão Preto 1kg", "Cesta Básica", "18 pacotes", 60, "Padaria Central"),
    mk("Óleo de Soja 900ml", "Cesta Básica", "12 garrafas", 90),
    mk("Macarrão Espaguete 500g", "Cesta Básica", "30 pacotes", 22, "Família Silva"),
    mk("Leite Integral 1L", "Laticínios", "20 caixas", 8, "Laticínios Vale Verde"),
    mk("Iogurte Natural", "Laticínios", "15 unidades", 4, "Supermercado Bairro"),
    mk("Queijo Minas", "Laticínios", "3 kg", 2, "Fazenda Boa Vista"),
    mk("Pão de Forma", "Perecíveis", "10 pacotes", 3, "Padaria Central"),
    mk("Banana Prata", "Perecíveis", "8 kg", 5),
    mk("Maçã Gala", "Perecíveis", "6 kg", 12, "Hortifruti São José"),
    mk("Tomate", "Perecíveis", "4 kg", 6),
    mk("Atum em Lata 170g", "Enlatados", "24 latas", 180, "Doação Anônima"),
    mk("Milho Verde em Lata", "Enlatados", "16 latas", 13),
    mk("Sardinha em Lata", "Enlatados", "20 latas", 200),
    mk("Suco de Laranja 1L", "Bebidas", "10 caixas", 30, "Distribuidora Sol"),
    mk("Água Mineral 1,5L", "Bebidas", "24 garrafas", 365),
    mk("Biscoito Cream Cracker", "Outros", "15 pacotes", 18),
    mk("Achocolatado em Pó 400g", "Outros", "8 caixas", 1, "Mercado Bom Preço"),
  ];
}

let state: FoodItem[] = [];
const listeners = new Set<() => void>();

function load() {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      state = JSON.parse(raw);
    } else {
      state = seed();
      localStorage.setItem(KEY, JSON.stringify(state));
    }
  } catch {
    state = seed();
  }
}

function persist() {
  if (typeof window !== "undefined") {
    localStorage.setItem(KEY, JSON.stringify(state));
  }
  listeners.forEach((l) => l());
}

let loaded = false;
function ensureLoaded() {
  if (!loaded && typeof window !== "undefined") {
    load();
    loaded = true;
  }
}

export function useInventory(): FoodItem[] {
  ensureLoaded();
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
    () => [],
  );
}

export function addItem(item: Omit<FoodItem, "id" | "createdAt">) {
  ensureLoaded();
  state = [{ ...item, id: crypto.randomUUID(), createdAt: new Date().toISOString() }, ...state];
  persist();
}

export function updateItem(id: string, patch: Partial<FoodItem>) {
  ensureLoaded();
  state = state.map((i) => (i.id === id ? { ...i, ...patch } : i));
  persist();
}

export function distributeItem(id: string) {
  ensureLoaded();
  state = state.filter((i) => i.id !== id);
  persist();
}

export function resetInventory() {
  state = seed();
  persist();
}

export const CATEGORIES: FoodCategory[] = [
  "Cesta Básica",
  "Perecíveis",
  "Enlatados",
  "Laticínios",
  "Bebidas",
  "Outros",
];