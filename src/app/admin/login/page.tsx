"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    if (res.ok) {
      router.push("/admin");
    } else {
      setError("비밀번호가 올바르지 않습니다.");
    }
  }

  return (
    <main className="login">
      <h1>Studio</h1>
      <p>관리자 로그인</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-label="Password" autoComplete="current-password" placeholder="Password"
          className="w-full bg-surface border border-border rounded-sm px-4 py-2.5 text-sm text-text placeholder:text-text-secondary focus:outline-none focus:border-teal"
          autoFocus
        />
        {error && (
          <p className="text-xs text-red-400">{error}</p>
        )}
        <button
          type="submit"
          className="w-full bg-teal/10 border border-teal/30 text-teal rounded-sm px-4 py-2.5 text-sm font-(family-name:--font-mono) hover:bg-teal/20 transition-colors"
        >
          Login
        </button>
      </form>
    </main>
  );
}
