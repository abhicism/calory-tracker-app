import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "CalorieAI",
  description: "AI-powered calorie and nutrition tracker"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
