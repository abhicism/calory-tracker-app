"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, Pencil, Save, Trash2, X } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import type { FoodLog } from "@/lib/types";

export default function HistoryPage() {
  const [items, setItems] = useState<FoodLog[]>([]);
  const [search, setSearch] = useState("");
  const [date, setDate] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState<Partial<FoodLog>>({});

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (date) {
      params.set("start_date", date);
      params.set("end_date", date);
    }
    api<{ items: FoodLog[] }>(`/api/history?${params.toString()}`).then((response) => setItems(response.items));
  }, [search, date]);

  const total = useMemo(() => items.reduce((sum, item) => sum + item.calories, 0), [items]);

  async function remove(id: number) {
    await api(`/api/history/${id}`, { method: "DELETE" });
    setItems((current) => current.filter((item) => item.id !== id));
  }

  async function saveEdit(item: FoodLog) {
    const updated = await api<FoodLog>(`/api/history/${item.id}`, {
      method: "PUT",
      body: JSON.stringify({
        meal_type: draft.meal_type ?? item.meal_type,
        quantity: Number(draft.quantity ?? item.quantity),
        calories: Number(draft.calories ?? item.calories),
        protein: Number(draft.protein ?? item.protein),
        carbs: Number(draft.carbs ?? item.carbs),
        fat: Number(draft.fat ?? item.fat)
      })
    });
    setItems((current) => current.map((row) => (row.id === item.id ? updated : row)));
    setEditingId(null);
    setDraft({});
  }

  function exportCsv() {
    const rows = [["Food", "Meal", "Quantity", "Calories", "Protein", "Carbs", "Fat", "Consumed At"], ...items.map((item) => [item.name, item.meal_type, item.quantity, item.calories, item.protein, item.carbs, item.fat, item.consumed_at])];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "calorieai-history.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold">History</h1>
            <p className="text-foreground/65">Search, filter, delete, and export food logs.</p>
          </div>
          <Button variant="outline" onClick={exportCsv}><Download className="h-4 w-4" /> Export CSV</Button>
        </div>
        <Card>
          <CardContent className="grid gap-3 p-5 md:grid-cols-[1fr_220px_160px]">
            <Input placeholder="Search foods" value={search} onChange={(event) => setSearch(event.target.value)} />
            <Input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
            <div className="flex items-center rounded-md bg-muted px-3 text-sm font-semibold">{Math.round(total)} kcal</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Food Logs</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {items.map((item) => (
              <div key={item.id} className="grid gap-3 rounded-md bg-muted p-3 md:grid-cols-[1fr_130px_130px_96px] md:items-center">
                <div>
                  <div className="font-medium">{item.name}</div>
                  <div className="text-sm text-foreground/60">{new Date(item.consumed_at).toLocaleString()}</div>
                </div>
                {editingId === item.id ? (
                  <>
                    <Input value={String(draft.meal_type ?? item.meal_type)} onChange={(event) => setDraft((current) => ({ ...current, meal_type: event.target.value }))} />
                    <Input type="number" value={String(draft.calories ?? item.calories)} onChange={(event) => setDraft((current) => ({ ...current, calories: Number(event.target.value) }))} />
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => saveEdit(item)} aria-label="Save log" title="Save log"><Save className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => { setEditingId(null); setDraft({}); }} aria-label="Cancel edit" title="Cancel edit"><X className="h-4 w-4" /></Button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-sm">{item.meal_type}</div>
                    <div className="font-semibold">{item.calories} kcal</div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => { setEditingId(item.id); setDraft(item); }} aria-label="Edit log" title="Edit log"><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => remove(item.id)} aria-label="Delete log" title="Delete log"><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
