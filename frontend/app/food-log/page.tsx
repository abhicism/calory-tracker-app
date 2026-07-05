"use client";

import { FormEvent, useState } from "react";
import { Camera, Lightbulb, ScanLine, Send } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { api } from "@/lib/api";
import type { MealType, ParsedFood } from "@/lib/types";

const mealTypes: MealType[] = ["Breakfast", "Lunch", "Dinner", "Snacks"];

export default function FoodLogPage() {
  const [text, setText] = useState("2 rotis and dal");
  const [mealType, setMealType] = useState<MealType>("Lunch");
  const [foods, setFoods] = useState<ParsedFood[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function parse(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const response = await api<{ foods: ParsedFood[] }>("/api/food/parse", {
        method: "POST",
        body: JSON.stringify({ text })
      });
      setFoods(response.foods);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not parse food");
    } finally {
      setLoading(false);
    }
  }

  async function save(food: ParsedFood) {
    await api("/api/food/log", {
      method: "POST",
      body: JSON.stringify({ ...food, meal_type: mealType })
    });
    setMessage(`${food.name} saved to ${mealType}`);
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-semibold">Food Log</h1>
          <p className="text-foreground/65">Enter meals naturally and review nutrition before saving.</p>
        </div>
        <Card>
          <CardHeader><CardTitle>AI Food Parser</CardTitle></CardHeader>
          <CardContent>
            <form className="grid gap-3 md:grid-cols-[1fr_180px_auto]" onSubmit={parse}>
              <Input value={text} onChange={(event) => setText(event.target.value)} placeholder="2 bananas and 1 glass milk" />
              <Select value={mealType} onChange={(event) => setMealType(event.target.value as MealType)}>
                {mealTypes.map((type) => <option key={type}>{type}</option>)}
              </Select>
              <Button disabled={loading}>{loading ? "Parsing" : <><Send className="h-4 w-4" /> Parse</>}</Button>
            </form>
          </CardContent>
        </Card>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { icon: ScanLine, label: "Barcode scanner" },
            { icon: Camera, label: "Food image upload" },
            { icon: Lightbulb, label: "AI meal recommendation" }
          ].map((item) => (
            <Card key={item.label}>
              <CardContent className="flex items-center gap-3 p-5">
                <item.icon className="h-5 w-5 text-primary" />
                <span className="font-medium">{item.label}</span>
              </CardContent>
            </Card>
          ))}
        </div>
        {message ? <p className="text-sm text-secondary">{message}</p> : null}
        <div className="grid gap-4">
          {foods.map((food) => (
            <Card key={`${food.name}-${food.quantity}`}>
              <CardContent className="grid gap-4 p-5 md:grid-cols-[1fr_auto] md:items-center">
                <div>
                  <div className="text-lg font-semibold">{food.quantity} {food.unit} {food.name}</div>
                  <div className="mt-2 grid grid-cols-4 gap-2 text-sm text-foreground/70">
                    <span>{food.calories} kcal</span>
                    <span>{food.protein}g protein</span>
                    <span>{food.carbs}g carbs</span>
                    <span>{food.fat}g fat</span>
                  </div>
                </div>
                <Button onClick={() => save(food)}>Save meal</Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
