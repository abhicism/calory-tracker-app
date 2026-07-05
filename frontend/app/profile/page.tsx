"use client";

import { FormEvent, useEffect, useState } from "react";

import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { api } from "@/lib/api";
import type { Profile } from "@/lib/types";

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api<Profile>("/api/profile").then(setProfile);
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    const updated = await api<Profile>("/api/profile", {
      method: "PUT",
      body: JSON.stringify({
        ...payload,
        age: Number(payload.age),
        height: Number(payload.height),
        weight: Number(payload.weight)
      })
    });
    setProfile(updated);
    setMessage("Profile updated");
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-semibold">Profile</h1>
          <p className="text-foreground/65">Your daily calorie goal updates automatically.</p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Health Profile</CardTitle>
            {profile ? <p className="text-sm text-foreground/65">Recommended daily calories: <strong>{profile.calorie_goal}</strong></p> : null}
          </CardHeader>
          <CardContent>
            <form className="grid gap-4 md:grid-cols-2" onSubmit={submit}>
              <Input name="name" defaultValue={profile?.name} placeholder="Name" />
              <Input name="age" defaultValue={profile?.age ?? ""} placeholder="Age" type="number" />
              <Select name="gender" defaultValue={profile?.gender ?? "male"}>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </Select>
              <Input name="height" defaultValue={profile?.height ?? ""} placeholder="Height cm" type="number" />
              <Input name="weight" defaultValue={profile?.weight ?? ""} placeholder="Weight kg" type="number" />
              <Select name="activity_level" defaultValue={profile?.activity_level ?? "moderate"}>
                <option value="sedentary">Sedentary</option>
                <option value="light">Light</option>
                <option value="moderate">Moderate</option>
                <option value="active">Active</option>
                <option value="athlete">Athlete</option>
              </Select>
              <Select name="goal" defaultValue={profile?.goal ?? "maintenance"}>
                <option value="weight_loss">Weight Loss</option>
                <option value="maintenance">Maintenance</option>
                <option value="weight_gain">Weight Gain</option>
              </Select>
              <div className="flex items-center gap-3 md:col-span-2">
                <Button>Save profile</Button>
                {message ? <span className="text-sm text-secondary">{message}</span> : null}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
