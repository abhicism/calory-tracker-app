import Link from "next/link";
import { ArrowRight, ScanLine, Sparkles, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";

export default function LandingPage() {
  return (
    <main className="min-h-screen">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5">
        <div className="text-lg font-semibold">CalorieAI</div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button asChild><Link href="/login">Login</Link></Button>
        </div>
      </header>
      <section className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-6">
          <p className="text-sm font-semibold uppercase text-secondary">Natural language nutrition tracking</p>
          <h1 className="max-w-3xl text-5xl font-semibold leading-tight md:text-7xl">CalorieAI</h1>
          <p className="max-w-2xl text-lg text-foreground/70">
            Type meals like "2 rotis, dal, paneer curry" and get calories, protein, carbs, and fats in seconds.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="default"><Link href="/register">Start tracking <ArrowRight className="h-4 w-4" /></Link></Button>
            <Button asChild variant="outline"><Link href="/login">Open dashboard</Link></Button>
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-5 shadow-soft">
          <div className="rounded-md bg-muted p-5">
            <div className="mb-5 flex items-center justify-between">
              <span className="text-sm font-medium">Today</span>
              <span className="rounded-md bg-secondary px-2 py-1 text-xs font-semibold text-white">1,420 / 2,050 kcal</span>
            </div>
            <div className="grid gap-3">
              {["2 rotis and dal", "Paneer curry", "1 glass milk"].map((item, index) => (
                <div key={item} className="flex items-center justify-between rounded-md bg-card p-4">
                  <span>{item}</span>
                  <span className="font-semibold">{[420, 320, 150][index]} kcal</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-4 px-4 pb-10 md:grid-cols-3">
        {[
          { icon: Sparkles, title: "AI meal parsing", text: "Structured food extraction with OpenAI and local fallback." },
          { icon: ScanLine, title: "Barcode scanner", text: "Placeholder flow ready for a scanner SDK." },
          { icon: Upload, title: "Food image upload", text: "Upload placeholder prepared for vision-based logging." }
        ].map((item) => (
          <Card key={item.title}>
            <CardHeader>
              <item.icon className="h-5 w-5 text-primary" />
              <CardTitle>{item.title}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-foreground/65">{item.text}</CardContent>
          </Card>
        ))}
      </section>
    </main>
  );
}
