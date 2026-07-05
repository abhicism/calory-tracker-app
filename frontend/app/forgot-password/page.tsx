"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await api<{ message: string }>("/api/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email: form.get("email") })
      });
      setMessage(response.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to send reset link");
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-4">
      <Card className="mx-auto w-full max-w-md">
        <CardHeader>
          <CardTitle>Reset password</CardTitle>
          <p className="text-sm text-foreground/65">Enter your email and CalorieAI will prepare a reset flow.</p>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={submit}>
            <Input name="email" placeholder="Email" type="email" required />
            {message ? <p className="text-sm text-secondary">{message}</p> : null}
            {error ? <p className="text-sm text-red-500">{error}</p> : null}
            <Button className="w-full">Send reset link</Button>
          </form>
          <Link href="/login" className="mt-4 inline-block text-sm text-foreground/65 hover:text-foreground">Back to login</Link>
        </CardContent>
      </Card>
    </main>
  );
}
