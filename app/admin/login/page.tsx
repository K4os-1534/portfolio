"use client";

import { useState, useTransition } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Lock, Terminal } from "lucide-react";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    startTransition(async () => {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid credentials. Access denied.");
      } else {
        router.push("/admin");
        router.refresh();
      }
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-black grid-bg">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-[#CB2957]/15 border border-[#CB2957]/30 mb-4">
            <Lock size={20} className="text-[#CB2957]" />
          </div>
          <h1 className="font-mono text-xl text-[#EEEEEE] font-bold">
            Admin Access
          </h1>
          <p className="font-mono text-xs text-[#DDDDDD]/40 mt-1">
            Authenticated sessions only
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 space-y-4">
          <div>
            <label className="font-mono text-xs text-[#DDDDDD]/60 mb-1.5 block">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-black border border-[#1a1a1a] rounded px-3 py-2.5 font-mono text-sm text-[#DDDDDD] placeholder-[#DDDDDD]/20 focus:border-[#CB2957]/50 focus:outline-none transition-colors"
              placeholder="admin@portfolio.dev"
            />
          </div>
          <div>
            <label className="font-mono text-xs text-[#DDDDDD]/60 mb-1.5 block">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-black border border-[#1a1a1a] rounded px-3 py-2.5 font-mono text-sm text-[#DDDDDD] placeholder-[#DDDDDD]/20 focus:border-[#CB2957]/50 focus:outline-none transition-colors"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="font-mono text-xs text-red-400 border border-red-400/20 bg-red-400/5 rounded p-2">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="w-full flex items-center justify-center gap-2 font-mono text-sm py-2.5 bg-[#CB2957] text-white rounded hover:bg-[#e0305f] disabled:opacity-50 transition-colors"
          >
            <Terminal size={14} />
            {isPending ? "Authenticating..." : "$ sudo access --admin"}
          </button>
        </form>
      </div>
    </div>
  );
}
