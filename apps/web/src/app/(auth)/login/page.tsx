"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api, setAccessToken } from "@/lib/api";
import type { AuthTokens } from "@wandr/types";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.post<{ accessToken: string } & AuthTokens>("/auth/login", {
        email,
        password,
      });
      setAccessToken(res.accessToken);
      router.push("/map");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white rounded-[12px] border border-black/[0.09] shadow-sm p-8">
      {/* Brand */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-[#1C3A2B] font-voice">Wandr</h1>
        <p className="text-sm text-[#8DA898] mt-1">Welcome back</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-[#3D5C48] mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
            required
            className="w-full px-3 py-2.5 rounded-lg border border-black/10 text-sm outline-none focus:border-[#4A7C59] transition-colors"
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#3D5C48] mb-1">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
            required
            className="w-full px-3 py-2.5 rounded-lg border border-black/10 text-sm outline-none focus:border-[#4A7C59] transition-colors"
            placeholder="••••••••"
          />
        </div>

        {error && (
          <p className="text-xs text-[#C2697A] bg-[#FAEAED] px-3 py-2 rounded-lg">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#1C3A2B] text-white py-2.5 rounded-lg text-sm font-medium disabled:opacity-60 hover:bg-[#2D5A3D] transition-colors"
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <div className="mt-4 text-center">
        <span className="text-xs text-[#8DA898]">No account? </span>
        <Link href="/register" className="text-xs text-[#4A7C59] font-medium hover:underline">
          Sign up
        </Link>
      </div>
    </div>
  );
}
