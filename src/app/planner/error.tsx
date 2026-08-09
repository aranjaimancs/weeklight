"use client";

import { RefreshCw } from "lucide-react";
import { APP_CONFIG } from "@/lib/config";

export default function PlannerError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="simple-page planner-error">
      <p className="eyebrow">{APP_CONFIG.name}</p>
      <h1>Your planner couldn’t open just yet.</h1>
      <p>Your assignments are still safe. Check your connection and try once more.</p>
      <button type="button" className="primary-button" onClick={reset}><RefreshCw size={17} /> Try Again</button>
    </main>
  );
}
