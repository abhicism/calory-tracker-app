"use client";

import { useEffect, useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { AppShell } from "@/components/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/lib/api";
import type { Dashboard } from "@/lib/types";

export default function DashboardPage() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Dashboard>("/api/dashboard").then(setData).catch((err) => setError(err.message));
  }, []);

  const macros = data
    ? [
        { name: "Protein", value: data.protein, fill: "hsl(var(--secondary))" },
        { name: "Carbs", value: data.carbs, fill: "hsl(var(--primary))" },
        { name: "Fat", value: data.fat, fill: "hsl(var(--accent))" }
      ]
    : [];

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-semibold">Dashboard</h1>
          <p className="text-foreground/65">Daily progress, nutrition split, and recent meals.</p>
        </div>
        {error ? <p className="text-sm text-red-500">{error}</p> : null}
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ["Goal Calories", data?.goal_calories ?? 0],
            ["Consumed", data?.consumed_calories ?? 0],
            ["Remaining", data?.remaining_calories ?? 0]
          ].map(([label, value]) => (
            <Card key={label}>
              <CardHeader><CardTitle>{label}</CardTitle></CardHeader>
              <CardContent><div className="text-3xl font-semibold">{value}</div></CardContent>
            </Card>
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-[1.4fr_0.8fr]">
          <Card>
            <CardHeader><CardTitle>Daily Calories</CardTitle></CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data?.daily ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="calories" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.18} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Nutrition Breakdown</CardTitle></CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={macros} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={3} />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
        <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
          <Card>
            <CardHeader><CardTitle>Weekly Calories</CardTitle></CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.weekly ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="calories" fill="hsl(var(--secondary))" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Monthly Calories</CardTitle></CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data?.monthly ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="calories" stroke="hsl(var(--accent))" fill="hsl(var(--accent))" fillOpacity={0.18} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
        <Card>
            <CardHeader><CardTitle>Recent Meals</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {(data?.recent_meals ?? []).map((meal) => (
                <div key={meal.id} className="flex items-center justify-between rounded-md bg-muted p-3 text-sm">
                  <div>
                    <div className="font-medium">{meal.name}</div>
                    <div className="text-foreground/60">{meal.meal_type}</div>
                  </div>
                  <div className="font-semibold">{meal.calories} kcal</div>
                </div>
              ))}
            </CardContent>
          </Card>
      </div>
    </AppShell>
  );
}
