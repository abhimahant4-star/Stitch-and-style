"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="card-lux mx-auto mt-10 max-w-lg p-10 text-center">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-red-50 text-red-600">
        <AlertTriangle className="size-7" />
      </span>
      <h2 className="mt-5 text-3xl">Something went wrong</h2>
      <p className="mt-2 text-sm text-charcoal-500">
        {error.message?.includes("MONGODB_URI") ? "The database is not configured. Add MONGODB_URI to .env.local and restart the server." : "We couldn't load this page. Please check your database connection and try again."}
      </p>
      <Button className="mt-6" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}
