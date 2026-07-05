import * as React from "react";

import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className, ...props }, ref) => {
  return (
    <input
      ref={ref}
      className={cn("h-10 w-full rounded-md border border-border bg-card px-3 text-sm outline-none transition placeholder:text-foreground/45 focus:ring-2 focus:ring-primary", className)}
      {...props}
    />
  );
});
Input.displayName = "Input";
