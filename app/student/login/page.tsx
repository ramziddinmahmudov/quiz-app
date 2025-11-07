"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function StudentLoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/student/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    const data = await res.json();
    if (res.ok) {
      document.cookie = `token=${data.token}; path=/`;
      router.push("/quiz");
    } else {
      setError(data.error || "Login failed");
    }
  };

  return (
    <div>
      <main className="flex items-center justify-center min-h-screen bg-gray-50">
        <form onSubmit={handleLogin} className="p-8 bg-white shadow-lg rounded-md space-y-4 w-[350px]">
          <h1 className="text-2xl font-semibold text-center">Student Login</h1>
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="border p-2 w-full rounded"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="border p-2 w-full rounded"
            required
          />
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button type="submit" className="bg-blue-600 text-white w-full py-2 rounded hover:bg-blue-700">
            Login
          </button>
        </form>
      </main>
      <Link href="/login">
        <div className="absolute bottom-4 right-8">
          <Button className="cursor-pointer bg-blue-400 hover:bg-blue-500">Admin Login <ArrowRight/></Button>
        </div>
      </Link>
    </div>
  );
}

