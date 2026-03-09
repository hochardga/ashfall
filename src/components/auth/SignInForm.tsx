"use client";

import { useAuthActions } from "@convex-dev/auth/react";
import { useRouter } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";

export function SignInForm({ nextPath }: { nextPath: string }) {
  const router = useRouter();
  const { signIn } = useAuthActions();
  const [mode, setMode] = useState<"signIn" | "signUp">("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const title = useMemo(
    () => (mode === "signIn" ? "Return to the caseboard" : "Open a new dossier"),
    [mode],
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await signIn("password", {
        flow: mode,
        email,
        password,
        redirectTo: nextPath,
      });
      router.push(nextPath);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to authenticate.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl shadow-black/30 backdrop-blur">
      <p className="text-xs uppercase tracking-[0.3em] text-[#b89a62]">Secure Access</p>
      <h1 className="mt-4 text-3xl font-semibold text-[#f4f1eb]">{title}</h1>
      <p className="mt-3 text-sm leading-6 text-white/65">
        Use email and password for the Phase 0 baseline. OAuth providers can be
        layered in after the foundation is stable.
      </p>
      <div className="mt-6 grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-black/20 p-1 text-sm text-white/70">
        <button
          className={`rounded-xl px-4 py-2 transition ${
            mode === "signIn" ? "bg-[#7b1e28] text-white" : "hover:bg-white/5"
          }`}
          onClick={() => setMode("signIn")}
          type="button"
        >
          Sign In
        </button>
        <button
          className={`rounded-xl px-4 py-2 transition ${
            mode === "signUp" ? "bg-[#7b1e28] text-white" : "hover:bg-white/5"
          }`}
          onClick={() => setMode("signUp")}
          type="button"
        >
          Create Account
        </button>
      </div>
      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <label className="block text-sm text-white/80">
          Email
          <input
            autoComplete="email"
            className="mt-2 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-base text-white outline-none transition focus:border-[#b89a62]"
            onChange={(event) => setEmail(event.target.value)}
            required
            type="email"
            value={email}
          />
        </label>
        <label className="block text-sm text-white/80">
          Password
          <input
            autoComplete={mode === "signIn" ? "current-password" : "new-password"}
            className="mt-2 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-base text-white outline-none transition focus:border-[#b89a62]"
            minLength={8}
            onChange={(event) => setPassword(event.target.value)}
            required
            type="password"
            value={password}
          />
        </label>
        {error ? (
          <p className="rounded-2xl border border-[#b54545]/50 bg-[#b54545]/15 px-4 py-3 text-sm text-[#f4f1eb]">
            {error}
          </p>
        ) : null}
        <button
          className="w-full rounded-2xl bg-[#7b1e28] px-4 py-3 text-sm font-medium uppercase tracking-[0.2em] text-white transition hover:bg-[#651821] disabled:cursor-not-allowed disabled:opacity-50"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting
            ? "Authenticating..."
            : mode === "signIn"
              ? "Enter the archive"
              : "Create access"}
        </button>
      </form>
    </div>
  );
}
