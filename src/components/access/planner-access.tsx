"use client";

import { FormEvent, useRef, useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { APP_CONFIG } from "@/lib/config";

type PlannerAccessProps = {
  onOpened?: () => void;
};

export function PlannerAccess({ onOpened }: PlannerAccessProps) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [opening, setOpening] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (opening) return;
    if (!code.trim()) {
      setMessage("Enter your planner code.");
      inputRef.current?.focus();
      return;
    }

    setOpening(true);
    setMessage(null);
    try {
      const response = await fetch("/api/access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const body = (await response.json()) as { message?: string };
      if (!response.ok) {
        setMessage(body.message ?? "That planner code doesn’t match.");
        setOpening(false);
        inputRef.current?.focus();
        return;
      }

      if (onOpened) onOpened();
      else router.replace("/planner");
    } catch {
      setMessage("Weeklight couldn’t open just yet. Check your connection and try again.");
      setOpening(false);
      inputRef.current?.focus();
    }
  }

  return (
    <main className="access-page">
      <section className="access-card" aria-labelledby="access-title">
        <div className="access-mark" aria-hidden="true">
          <Sparkles size={20} strokeWidth={1.8} />
        </div>
        <p className="access-wordmark">{APP_CONFIG.name}</p>
        <h1 id="access-title">Open your planner</h1>
        <p className="access-intro">Your week is waiting right where you left it.</p>

        <form onSubmit={handleSubmit} className="access-form" noValidate>
          <label htmlFor="planner-code">Planner code</label>
          <input
            ref={inputRef}
            id="planner-code"
            name="planner-code"
            type="password"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            autoComplete="current-password"
            autoFocus
            aria-describedby={message ? "access-message" : undefined}
          />
          {message ? (
            <p id="access-message" className="form-message" role="alert">
              {message}
            </p>
          ) : null}
          <button type="submit" className="primary-button access-button" disabled={opening}>
            {opening ? "Opening…" : "Open Planner"}
            {!opening ? <ArrowRight size={17} aria-hidden="true" /> : null}
          </button>
        </form>
        <p className="access-note">You’ll only need this once on each device.</p>
      </section>
    </main>
  );
}
