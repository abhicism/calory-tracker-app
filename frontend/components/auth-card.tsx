"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api, setToken } from "@/lib/api";

type Props = { mode: "login" | "register" };

export function AuthCard({ mode }: Props) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const data = new FormData(event.currentTarget);
    try {
      const response = await api<{ access_token: string }>(mode === "login" ? "/api/auth/login" : "/api/auth/register", {
        method: "POST",
        body: JSON.stringify(Object.fromEntries(data.entries()))
      });
      setToken(response.access_token);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader>
        <CardTitle>{mode === "login" ? "Welcome back" : "Create your account"}</CardTitle>
        <p className="text-sm text-foreground/65">{mode === "login" ? "Log meals faster with AI nutrition parsing." : "Start tracking calories with smart food detection."}</p>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={submit}>
          {mode === "register" ? <Input name="name" placeholder="Name" required minLength={2} /> : null}
          <Input name="email" placeholder="Email" type="email" required />
          <Input name="password" placeholder="Password" type="password" required minLength={8} />
          {error ? <p className="text-sm text-red-500">{error}</p> : null}
          <Button className="w-full" disabled={loading}>{loading ? "Please wait" : mode === "login" ? "Login" : "Sign Up"}</Button>
        </form>
        <div className="mt-4 flex items-center justify-between text-sm text-foreground/65">
          <Link href={mode === "login" ? "/register" : "/login"} className="hover:text-foreground">
            {mode === "login" ? "Create account" : "Already registered"}
          </Link>
          {mode === "login" ? <Link href="/forgot-password" className="hover:text-foreground">Forgot password</Link> : null}
        </div>
      </CardContent>
    </Card>
  );
}
