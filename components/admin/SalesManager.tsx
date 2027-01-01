"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Download,
  HandCoins,
  IndianRupee,
  Loader2,
  Pencil,
  Plus,
  Receipt,
  Search,
  Trash2,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmDialog } from "./ConfirmDialog";
import { formatPrice } from "@/lib/i18n/format";
import type { PaymentMethod, PaymentStatus, Sale, SaleItemType } from "@/types";

export interface CatalogueOption {
  id: string;
  type: Exclude<SaleItemType, "other">;
  name: string;
  price: number;
  unit: string;
}

interface SalesManagerProps {
  initialSales: Sale[];
  catalogue: CatalogueOption[];
  today: string;
}

interface SaleForm {
  date: string;
  customerName: string;
  customerPhone: string;
  itemType: SaleItemType;
  itemId: string;
  itemName: string;
  quantity: number | "";
  unit: string;
  unitPrice: number | "";
  total: number | "";
  amountPaid: number | "";
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  notes: string;
}

const ITEM_TYPE_OPTIONS: Array<{ value: SaleItemType; label: string }> = [
  { value: "bird", label: "Bird" },
  { value: "egg", label: "Egg" },
  { value: "chick", label: "Chick" },
  { value: "kg-sale", label: "KG Sale" },
  { value: "other", label: "Other" },
];

const STATUS_OPTIONS: Array<{ value: PaymentStatus; label: string }> = [
  { value: "paid", label: "Paid" },
  { value: "partial", label: "Partial" },
  { value: "pending", label: "Pending" },
];

const METHOD_OPTIONS: Array<{ value: PaymentMethod; label: string }> = [
  { value: "cash", label: "Cash" },
  { value: "upi", label: "UPI" },
  { value: "bank", label: "Bank transfer" },
  { value: "other", label: "Other" },
];

const UNIT_DEFAULTS: Record<SaleItemType, string> = {
  bird: "bird",
  egg: "egg",
  chick: "chick",
  "kg-sale": "kg",
  other: "unit",
};

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function formatSaleDate(dateKey: string): string {
  const date = new Date(dateKey + "T00:00:00Z");
  if (Number.isNaN(date.getTime())) return dateKey || "—";
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(date);
}

function formatMonth(monthKey: string): string {
  const date = new Date(monthKey + "-01T00:00:00Z");
  if (Number.isNaN(date.getTime())) return monthKey;
  return new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" }).format(date);
}

function typeLabel(type: string): string {
  return ITEM_TYPE_OPTIONS.find((option) => option.value === type)?.label ?? type;
}

function statusLabel(status: string): string {
  return STATUS_OPTIONS.find((option) => option.value === status)?.label ?? status;
}

function methodLabel(method: string): string {
  return METHOD_OPTIONS.find((option) => option.value === method)?.label ?? method;
}

function balanceOf(sale: Sale): number {
  return Math.max(0, sale.total - sale.amountPaid);
}

function emptyForm(today: string): SaleForm {
  return {
    date: today,
    customerName: "",
    customerPhone: "",
    itemType: "bird",
    itemId: "",
    itemName: "",
    quantity: 1,
    unit: "bird",
    unitPrice: "",
    total: "",
    amountPaid: "",
    paymentStatus: "paid",
    paymentMethod: "cash",
    notes: "",
  };
}

function formFromSale(sale: Sale): SaleForm {
  return {
    date: sale.date,
    customerName: sale.customerName,
    customerPhone: sale.customerPhone ?? "",
    itemType: sale.itemType,
    itemId: sale.itemId ?? "",
    itemName: sale.itemName,
    quantity: sale.quantity,
    unit: sale.unit,
    unitPrice: sale.unitPrice,
    total: sale.total,
    amountPaid: sale.amountPaid,
    paymentStatus: sale.paymentStatus,
    paymentMethod: sale.paymentMethod,
    notes: sale.notes ?? "",
  };
}

function csvCell(value: unknown): string {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
}

export function SalesManager({ initialSales, catalogue, today }: SalesManagerProps) {
  const [sales, setSales] = useState<Sale[]>(initialSales);
  const [query, setQuery] = useState("");
  const [monthFilter, setMonthFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Sale | null>(null);
  const [form, setForm] = useState<SaleForm>(() => emptyForm(today));
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Sale | null>(null);
  const [deleting, setDeleting] = useState(false);

  const currentMonth = today.slice(0, 7);

  const summary = useMemo(() => {
    const monthSales = sales.filter((sale) => sale.date.startsWith(currentMonth));
    const allRevenue = sales.reduce((sum, sale) => sum + sale.total, 0);
    const allCollected = sales.reduce((sum, sale) => sum + sale.amountPaid, 0);
    return {
      monthRevenue: monthSales.reduce((sum, sale) => sum + sale.total, 0),
      monthCollected: monthSales.reduce((sum, sale) => sum + sale.amountPaid, 0),
      monthCount: monthSales.length,
      pending: sales.reduce((sum, sale) => sum + balanceOf(sale), 0),
      allRevenue,
      allCollected,
      allCount: sales.length,
      average: sales.length > 0 ? Math.round(allRevenue / sales.length) : 0,
    };
  }, [sales, currentMonth]);

  const months = useMemo(() => {
    const set = new Set<string>();
    for (const sale of sales) set.add(sale.date.slice(0, 7));
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [sales]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...sales]
      .filter((sale) => {
        if (q) {
          const haystack = [sale.id, sale.customerName, sale.customerPhone, sale.itemName, sale.notes ?? ""]
            .join(" ")
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        if (monthFilter !== "all" && !sale.date.startsWith(monthFilter)) return false;
        if (statusFilter !== "all" && sale.paymentStatus !== statusFilter) return false;
        if (typeFilter !== "all" && sale.itemType !== typeFilter) return false;
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [sales, query, monthFilter, statusFilter, typeFilter]);

  const filteredTotals = useMemo(
    () => ({
      total: filtered.reduce((sum, sale) => sum + sale.total, 0),
      paid: filtered.reduce((sum, sale) => sum + sale.amountPaid, 0),
      pending: filtered.reduce((sum, sale) => sum + balanceOf(sale), 0),
    }),
    [filtered],
  );

  const itemOptions = useMemo(
    () => catalogue.filter((item) => item.type === form.itemType),
    [catalogue, form.itemType],
  );

  const update = <K extends keyof SaleForm>(key: K, value: SaleForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const recalcTotal = (quantity: number | "", unitPrice: number | ""): number | "" => {
    if (quantity === "" || unitPrice === "") return "";
    return round2(quantity * unitPrice);
  };

  const setQuantity = (value: number | "") => {
    setForm((current) => {
      const total = recalcTotal(value, current.unitPrice);
      const next = { ...current, quantity: value, total };
      if (next.paymentStatus === "paid" && total !== "") next.amountPaid = total;
      if (next.paymentStatus === "pending") next.amountPaid = 0;
      return next;
    });
  };

  const setUnitPrice = (value: number | "") => {
    setForm((current) => {
      const total = recalcTotal(current.quantity, value);
      const next = { ...current, unitPrice: value, total };
      if (next.paymentStatus === "paid" && total !== "") next.amountPaid = total;
      if (next.paymentStatus === "pending") next.amountPaid = 0;
      return next;
    });
  };

  const setTotal = (value: number | "") => {
    setForm((current) => {
      const next = { ...current, total: value };
      if (next.paymentStatus === "paid" && value !== "") next.amountPaid = value;
      if (next.paymentStatus === "pending") next.amountPaid = 0;
      return next;
    });
  };

  const setStatus = (status: PaymentStatus) => {
    setForm((current) => {
      const total = typeof current.total === "number" ? current.total : 0;
      let amountPaid: number | "" = current.amountPaid;
      if (status === "paid") amountPaid = total;
      else if (status === "pending") amountPaid = 0;
      else if (typeof amountPaid !== "number" || amountPaid <= 0 || amountPaid >= total) {
        amountPaid = total > 0 ? round2(total / 2) : 0;
      }
      return { ...current, paymentStatus: status, amountPaid };
    });
  };

  const setItemType = (type: SaleItemType) => {
    setForm((current) => ({
      ...current,
      itemType: type,
      itemId: "",
      unit: UNIT_DEFAULTS[type],
    }));
  };

  const pickCatalogueItem = (id: string) => {
    const option = catalogue.find((item) => item.id === id);
    if (!option) {
      update("itemId", "");
      return;
    }
    setForm((current) => {
      const quantity = typeof current.quantity === "number" ? current.quantity : 1;
      const total = round2(quantity * option.price);
      const next: SaleForm = {
        ...current,
        itemId: option.id,
        itemName: option.name,
        unit: option.unit,
        unitPrice: option.price,
        total,
      };
      if (next.paymentStatus === "paid") next.amountPaid = total;
      if (next.paymentStatus === "pending") next.amountPaid = 0;
      return next;
    });
  };

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm(today));
    setDialogOpen(true);
  };

  const openEdit = (sale: Sale) => {
    setEditing(sale);
    setForm(formFromSale(sale));
    setDialogOpen(true);
  };

  const validate = (): string | null => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date)) return "Enter a valid sale date.";
    if (!form.customerName.trim()) return "Customer name is required.";
    if (!form.itemName.trim()) return "Item name is required.";
    if (form.quantity === "" || Number(form.quantity) <= 0) return "Quantity must be greater than 0.";
    if (!form.unit.trim()) return "Unit is required.";
    if (form.unitPrice === "" || Number(form.unitPrice) < 0) return "Enter a valid unit price.";
    if (form.total === "" || Number(form.total) < 0) return "Enter a valid total amount.";
    if (form.paymentStatus === "partial") {
      const paid = Number(form.amountPaid);
      if (form.amountPaid === "" || paid <= 0 || paid >= Number(form.total)) {
        return "For a partial payment, amount paid must be more than 0 and less than the total.";
      }
    }
    return null;
  };

  const handleSave = async () => {
    const problem = validate();
    if (problem) {
      toast.error(problem);
      return;
    }
    setSaving(true);
    try {
      const total = Number(form.total);
      const amountPaid =
        form.paymentStatus === "paid" ? total : form.paymentStatus === "pending" ? 0 : Number(form.amountPaid);
      const payload = {
        date: form.date,
        customerName: form.customerName.trim(),
        customerPhone: form.customerPhone.trim(),
        itemType: form.itemType,
        itemId: form.itemId || undefined,
        itemName: form.itemName.trim(),
        quantity: Number(form.quantity),
        unit: form.unit.trim(),
        unitPrice: Number(form.unitPrice),
        total,
        amountPaid,
        paymentStatus: form.paymentStatus,
        paymentMethod: form.paymentMethod,
        notes: form.notes.trim(),
      };
      const url = editing ? "/api/admin/sales/" + editing.id : "/api/admin/sales";
      const response = await fetch(url, {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as { item?: Sale; error?: string; details?: string };
      if (!response.ok || !result.item) {
        throw new Error(result.details ? result.error + ": " + result.details : result.error || "Could not save sale");
      }
      const saved = result.item;
      setSales((current) => {
        if (editing) return current.map((sale) => (sale.id === saved.id ? saved : sale));
        return [...current, saved];
      });
      toast.success(editing ? "Sale updated" : "Sale recorded");
      setDialogOpen(false);
      setEditing(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save sale");
    } finally {
      setSaving(false);
    }
  };

  const markPaid = async (sale: Sale) => {
    setBusyId(sale.id);
    try {
      const response = await fetch("/api/admin/sales/" + sale.id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentStatus: "paid" }),
      });
      const result = (await response.json()) as { item?: Sale; error?: string; details?: string };
      if (!response.ok || !result.item) {
        throw new Error(result.details ? result.error + ": " + result.details : result.error || "Could not update sale");
      }
      setSales((current) => current.map((entry) => (entry.id === sale.id ? result.item! : entry)));
      toast.success(sale.id + " marked as paid");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update sale");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const response = await fetch("/api/admin/sales/" + deleteTarget.id, { method: "DELETE" });
      const result = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok) throw new Error(result.error || "Could not delete sale");
      setSales((current) => current.filter((sale) => sale.id !== deleteTarget.id));
      toast.success("Sale deleted");
      setDeleteTarget(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete sale");
    } finally {
      setDeleting(false);
    }
  };

  const exportCsv = () => {
    const header = [
      "Sale ID",
      "Date",
      "Customer",
      "Phone",
      "Item Type",
      "Item",
      "Quantity",
      "Unit",
      "Unit Price",
      "Total",
      "Amount Paid",
      "Balance",
      "Payment Status",
      "Payment Method",
      "Notes",
    ];
    const rows = filtered.map((sale) => [
      sale.id,
      sale.date,
      sale.customerName,
      sale.customerPhone,
      typeLabel(sale.itemType),
      sale.itemName,
      sale.quantity,
      sale.unit,
      sale.unitPrice,
      sale.total,
      sale.amountPaid,
      balanceOf(sale),
      statusLabel(sale.paymentStatus),
      methodLabel(sale.paymentMethod),
      sale.notes ?? "",
    ]);
    const csv = [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "palle-pandhem-kodi-sales-" + today + ".csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("Exported " + filtered.length + " sales to CSV");
  };

  const cards = [
    {
      label: "This month",
      value: formatPrice(summary.monthRevenue),
      hint: summary.monthCount + (summary.monthCount === 1 ? " sale" : " sales") + " · " + formatPrice(summary.monthCollected) + " collected",
      icon: TrendingUp,
      accent: "bg-green/10 text-green",
    },
    {
      label: "Pending payments",
      value: formatPrice(summary.pending),
      hint: summary.pending > 0 ? "Follow up with customers" : "All payments collected",
      icon: HandCoins,
      accent: "bg-gold/20 text-gold",
    },
    {
      label: "All-time sales",
      value: formatPrice(summary.allRevenue),
      hint: summary.allCount + (summary.allCount === 1 ? " sale" : " sales") + " · " + formatPrice(summary.allCollected) + " collected",
      icon: IndianRupee,
      accent: "bg-green/10 text-green",
    },
    {
      label: "Average sale",
      value: formatPrice(summary.average),
      hint: "Across all recorded sales",
      icon: Wallet,
      accent: "bg-gold/20 text-gold",
    },
  ];

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold">Sales</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink">Sales</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink/55">
            Record every sale you close over WhatsApp, phone or in person. Track what was sold, how much was collected and
            what is still pending.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={exportCsv} disabled={filtered.length === 0}>
            <Download className="size-4" />
            Export CSV
          </Button>
          <Button type="button" onClick={openCreate}>
            <Plus className="size-4" />
            Record sale
          </Button>
        </div>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-2xl border border-ink/10 bg-cream p-5 shadow-soft">
            <div className="flex items-center justify-between gap-3">
              <span className={"grid size-10 shrink-0 place-items-center rounded-xl " + card.accent}>
                <card.icon className="size-5" />
              </span>
              <span className="truncate font-display text-2xl font-semibold text-ink">{card.value}</span>
            </div>
            <p className="mt-4 text-sm font-semibold text-ink">{card.label}</p>
            <p className="mt-0.5 text-xs text-ink/45">{card.hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-ink/10 bg-cream p-3 shadow-soft lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink/35" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search customer, phone, item or sale ID..."
            className="pl-9"
            aria-label="Search sales"
          />
        </div>
        <Select value={monthFilter} onChange={(event) => setMonthFilter(event.target.value)} wrapperClassName="lg:w-44" aria-label="Month">
          <option value="all">All months</option>
          {months.map((month) => (
            <option key={month} value={month}>{formatMonth(month)}</option>
          ))}
        </Select>
        <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} wrapperClassName="lg:w-36" aria-label="Payment status">
          <option value="all">All statuses</option>
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </Select>
        <Select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} wrapperClassName="lg:w-36" aria-label="Item type">
          <option value="all">All items</option>
          {ITEM_TYPE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </Select>
        <span className="whitespace-nowrap px-2 text-xs text-ink/45">
          {filtered.length} of {sales.length}
        </span>
      </div>

      {filtered.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 px-1 text-xs text-ink/55">
          <span className="inline-flex items-center gap-1.5">
            <Receipt className="size-3.5 text-ink/35" />
            Showing <strong className="font-semibold text-ink">{formatPrice(filteredTotals.total)}</strong>
          </span>
          <span>
            Collected <strong className="font-semibold text-green">{formatPrice(filteredTotals.paid)}</strong>
          </span>
          <span>
            Pending <strong className="font-semibold text-gold">{formatPrice(filteredTotals.pending)}</strong>
          </span>
        </div>
      )}

      <div className="mt-5 overflow-hidden rounded-2xl border border-ink/10 bg-cream shadow-soft">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse text-left">
            <thead>
              <tr className="border-b border-ink/10 bg-ink/[0.03]">
                {["Date", "Customer", "Item", "Qty × Price", "Total", "Paid", "Status", "Method", "Actions"].map((label) => (
                  <th
                    key={label}
                    className={
                      "px-4 py-3 text-[10px] font-bold uppercase tracking-[0.14em] text-ink/45" +
                      (label === "Actions" ? " text-right" : "")
                    }
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((sale) => {
                const balance = balanceOf(sale);
                const busy = busyId === sale.id;
                return (
                  <tr key={sale.id} className="border-b border-ink/8 last:border-0 hover:bg-green/[0.025]">
                    <td className="whitespace-nowrap px-4 py-3 align-middle">
                      <p className="text-sm font-medium text-ink">{formatSaleDate(sale.date)}</p>
                      <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wide text-ink/35">{sale.id}</p>
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <p className="text-sm font-semibold text-ink">{sale.customerName}</p>
                      <p className="mt-0.5 text-xs text-ink/45">{sale.customerPhone || "—"}</p>
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <p className="max-w-[220px] truncate text-sm text-ink/80" title={sale.itemName}>{sale.itemName}</p>
                      <div className="mt-1 flex items-center gap-1.5">
                        <Badge variant="outline">{typeLabel(sale.itemType)}</Badge>
                        {sale.itemId && <span className="font-mono text-[10px] text-ink/35">{sale.itemId}</span>}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 align-middle text-sm text-ink/70">
                      {sale.quantity} {sale.unit} × {formatPrice(sale.unitPrice)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 align-middle text-sm font-semibold text-green">
                      {formatPrice(sale.total)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 align-middle text-sm text-ink/70">
                      {formatPrice(sale.amountPaid)}
                      {balance > 0 && <span className="block text-[10px] text-gold">{formatPrice(balance)} due</span>}
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <Badge variant={sale.paymentStatus === "paid" ? "default" : sale.paymentStatus === "partial" ? "gold" : "sold"}>
                        {statusLabel(sale.paymentStatus)}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 align-middle text-xs text-ink/60">{methodLabel(sale.paymentMethod)}</td>
                    <td className="px-4 py-3 align-middle">
                      <div className="flex items-center justify-end gap-1">
                        {balance > 0 && (
                          <button
                            type="button"
                            onClick={() => void markPaid(sale)}
                            disabled={busy}
                            aria-label={"Mark " + sale.id + " as paid"}
                            title="Mark as paid"
                            className="grid size-8 place-items-center rounded-full text-ink/45 transition hover:bg-green/10 hover:text-green disabled:opacity-40"
                          >
                            {busy ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openEdit(sale)}
                          aria-label={"Edit " + sale.id}
                          title="Edit"
                          className="grid size-8 place-items-center rounded-full text-ink/45 transition hover:bg-green/10 hover:text-green"
                        >
                          <Pencil className="size-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(sale)}
                          aria-label={"Delete " + sale.id}
                          title="Delete"
                          className="grid size-8 place-items-center rounded-full text-ink/45 transition hover:bg-ink hover:text-cream"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="px-6 py-14 text-center">
            <p className="font-display text-xl font-semibold text-ink">
              {sales.length === 0 ? "No sales recorded yet" : "Nothing matches your filters"}
            </p>
            <p className="mt-1.5 text-sm text-ink/50">
              {sales.length === 0
                ? "Record your first sale to start tracking revenue."
                : "Try a different search term or clear the filters."}
            </p>
            {sales.length === 0 && (
              <Button type="button" onClick={openCreate} className="mt-5">
                <Plus className="size-4" />
                Record sale
              </Button>
            )}
          </div>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={(next) => (!saving ? setDialogOpen(next) : undefined)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit sale · " + editing.id : "Record a sale"}</DialogTitle>
            <DialogDescription>
              {editing
                ? "Update the sale details or payment status."
                : "Add the details of a sale you closed. It appears on the dashboard immediately."}
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto px-6 pb-2">
            <div className="space-y-7">
              <section>
                <h3 className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-green">
                  <span className="h-px w-5 bg-green/40" />
                  Sale details
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="sale-date">Sale date<span className="ml-1 text-gold">*</span></Label>
                    <Input id="sale-date" type="date" value={form.date} onChange={(event) => update("date", event.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sale-phone">Customer phone</Label>
                    <Input
                      id="sale-phone"
                      value={form.customerPhone}
                      onChange={(event) => update("customerPhone", event.target.value)}
                      placeholder="e.g. 98765 43210"
                      inputMode="tel"
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="sale-customer">Customer name<span className="ml-1 text-gold">*</span></Label>
                    <Input
                      id="sale-customer"
                      value={form.customerName}
                      onChange={(event) => update("customerName", event.target.value)}
                      placeholder="Customer name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sale-type">Item type<span className="ml-1 text-gold">*</span></Label>
                    <Select id="sale-type" value={form.itemType} onChange={(event) => setItemType(event.target.value as SaleItemType)}>
                      {ITEM_TYPE_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sale-item-ref">Linked catalogue item</Label>
                    <Select
                      id="sale-item-ref"
                      value={form.itemId}
                      onChange={(event) => pickCatalogueItem(event.target.value)}
                      disabled={form.itemType === "other"}
                    >
                      <option value="">{form.itemType === "other" ? "Not applicable" : "— Pick to autofill —"}</option>
                      {itemOptions.map((option) => (
                        <option key={option.id} value={option.id}>
                          {option.id} — {option.name} ({formatPrice(option.price)} / {option.unit})
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="sale-item-name">Item name<span className="ml-1 text-gold">*</span></Label>
                    <Input
                      id="sale-item-name"
                      value={form.itemName}
                      onChange={(event) => update("itemName", event.target.value)}
                      placeholder="e.g. Bhimavaram Fighter — Classic male"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sale-qty">Quantity<span className="ml-1 text-gold">*</span></Label>
                    <Input
                      id="sale-qty"
                      type="number"
                      min={0}
                      step="any"
                      value={form.quantity === "" ? "" : String(form.quantity)}
                      onChange={(event) => setQuantity(event.target.value === "" ? "" : Number(event.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sale-unit">Unit<span className="ml-1 text-gold">*</span></Label>
                    <Input
                      id="sale-unit"
                      value={form.unit}
                      onChange={(event) => update("unit", event.target.value)}
                      placeholder="bird, pair, egg, dozen, tray, chick, kg"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sale-price">Unit price (₹)<span className="ml-1 text-gold">*</span></Label>
                    <Input
                      id="sale-price"
                      type="number"
                      min={0}
                      step="any"
                      value={form.unitPrice === "" ? "" : String(form.unitPrice)}
                      onChange={(event) => setUnitPrice(event.target.value === "" ? "" : Number(event.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sale-total">Total amount (₹)<span className="ml-1 text-gold">*</span></Label>
                    <Input
                      id="sale-total"
                      type="number"
                      min={0}
                      step="any"
                      value={form.total === "" ? "" : String(form.total)}
                      onChange={(event) => setTotal(event.target.value === "" ? "" : Number(event.target.value))}
                    />
                    <p className="text-[11px] text-ink/45">Calculated from quantity × unit price. Edit if you gave a discount.</p>
                  </div>
                </div>
              </section>

              <section>
                <h3 className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-green">
                  <span className="h-px w-5 bg-green/40" />
                  Payment
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="sale-status">Payment status<span className="ml-1 text-gold">*</span></Label>
                    <Select id="sale-status" value={form.paymentStatus} onChange={(event) => setStatus(event.target.value as PaymentStatus)}>
                      {STATUS_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sale-method">Payment method</Label>
                    <Select id="sale-method" value={form.paymentMethod} onChange={(event) => update("paymentMethod", event.target.value as PaymentMethod)}>
                      {METHOD_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </Select>
                  </div>
                  {form.paymentStatus === "partial" && (
                    <div className="space-y-2">
                      <Label htmlFor="sale-paid">Amount paid (₹)<span className="ml-1 text-gold">*</span></Label>
                      <Input
                        id="sale-paid"
                        type="number"
                        min={0}
                        step="any"
                        value={form.amountPaid === "" ? "" : String(form.amountPaid)}
                        onChange={(event) => update("amountPaid", event.target.value === "" ? "" : Number(event.target.value))}
                      />
                      <p className="text-[11px] text-ink/45">
                        Balance due:{" "}
                        {formatPrice(Math.max(0, Number(form.total || 0) - Number(form.amountPaid || 0)))}
                      </p>
                    </div>
                  )}
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="sale-notes">Notes</Label>
                    <Textarea
                      id="sale-notes"
                      value={form.notes}
                      onChange={(event) => update("notes", event.target.value)}
                      placeholder="Delivery date, balance due date, etc."
                      rows={2}
                    />
                  </div>
                </div>
              </section>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="button" onClick={() => void handleSave()} disabled={saving}>
              {saving && <Loader2 className="size-4 animate-spin" />}
              {editing ? "Save changes" : "Record sale"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={"Delete sale " + (deleteTarget?.id ?? "") + "?"}
        description={
          "This permanently removes the sale for " +
          (deleteTarget?.customerName ?? "this customer") +
          " (" +
          formatPrice(deleteTarget?.total ?? 0) +
          ") from your records and dashboard."
        }
        confirmLabel="Delete sale"
        busy={deleting}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
