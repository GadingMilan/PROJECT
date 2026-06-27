"use client";

import React, { useState } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  ShieldCheck,
  Mail,
  LockKeyhole,
  ArrowRight,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const handleLogin = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message);
        return;
      }

      // save token
      localStorage.setItem(
        "token",
        data.token
      );

      localStorage.setItem(
        "role",
        data.user.role
      );

      localStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

      // redirect by role
      if (data.user.role === "user") {
        router.push("/dashboard");
      }

      if (data.user.role === "admin") {
        router.push("/admin/dashboard");
      }

      if (
        data.user.role === "superadmin"
      ) {
        router.push(
          "/super-admin/dashboard"
        );
      }
    } catch (error) {
      console.log(error);

      alert("Kesalahan Server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen overflow-hidden bg-[#f8fafc]">
      {/* Background Blur */}
      <div className="absolute left-[-120px] top-[-120px] h-[300px] w-[300px] rounded-full bg-slate-300/30 blur-3xl" />

      <div className="absolute bottom-[-120px] right-[-120px] h-[300px] w-[300px] rounded-full bg-slate-400/20 blur-3xl" />

      {/* Left Side */}
      <section className="hidden flex-1 flex-col justify-between bg-slate-900 p-14 text-white lg:flex">
        <div>
          <h1 className="text-3xl font-black tracking-tight">
            CivicReport
          </h1>
        </div>

        <div className="max-w-xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2">
            <ShieldCheck
              size={18}
              className="text-green-400"
            />

            <span className="text-sm text-slate-200">
              Akses Aman Kotamadya
            </span>
          </div>

          <h2 className="text-6xl font-black leading-tight tracking-tight">
            Platform pelaporan warga modern.
          </h2>

          <p className="mt-8 text-lg leading-8 text-slate-300">
            Hubungkan warga dengan pemerintah daerah melalui infrastruktur digital yang transparan, efisien, dan aman.
          </p>
        </div>

        <div className="rounded-[32px] border border-white/10 bg-white/5 p-8 backdrop-blur-xl">
          <p className="text-sm leading-7 text-slate-300">
            “CivicReport secara signifikan meningkatkan bagaimana kotamadya kami menangani keluhan publik dan pelaporan infrastruktur.”
          </p>

          <div className="mt-6">
            <h4 className="font-semibold">
              Sarah Johnson
            </h4>

            <p className="text-sm text-slate-400">
              Direktur Infrastruktur Kota
            </p>
          </div>
        </div>
      </section>

      {/* Right Side */}
      <section className="relative flex flex-1 items-center justify-center px-6 py-16">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="mb-10 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-slate-900 text-white shadow-xl">
              <ShieldCheck size={36} />
            </div>

            <h1 className="mt-8 text-5xl font-black tracking-tight text-slate-900">
              Selamat Datang Kembali
            </h1>

            <p className="mt-4 text-lg leading-8 text-slate-500">
              Masuk secara aman untuk terus memantau laporan warga.
            </p>
          </div>

          {/* Form */}
          <form
            onSubmit={handleLogin}
            className="rounded-[36px] border border-slate-200 bg-white p-8 shadow-xl"
          >
            {/* Email */}
            <div>
              <label className="mb-3 block text-sm font-semibold text-slate-700">
                Alamat Email Resmi
              </label>

              <div className="flex items-center gap-3 rounded-2xl border border-slate-200 px-5 py-4 focus-within:border-slate-900">
                <Mail
                  size={20}
                  className="text-slate-400"
                />

                <input
                  type="email"
                  placeholder="anda@contoh.com"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                  className="w-full bg-transparent outline-none"
                />
              </div>
            </div>

            {/* Password */}
            <div className="mt-6">
              <label className="mb-3 block text-sm font-semibold text-slate-700">
                Kata Sandi
              </label>

              <div className="flex items-center gap-3 rounded-2xl border border-slate-200 px-5 py-4 focus-within:border-slate-900">
                <LockKeyhole
                  size={20}
                  className="text-slate-400"
                />

                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) =>
                    setPassword(
                      e.target.value
                    )
                  }
                  className="w-full bg-transparent outline-none"
                />
              </div>
            </div>

            {/* Remember */}
            <div className="mt-6 flex items-center justify-between">
              <label className="flex items-center gap-3 text-sm text-slate-600 cursor-pointer">
                <input type="checkbox" />
                Ingat saya
              </label>

              <Link
                href="/forgot-password"
                className="text-sm font-medium text-slate-900"
              >
                Lupa kata sandi?
              </Link>
            </div>

            {/* Button */}
            <button
              disabled={loading}
              className="mt-8 flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 py-4 font-semibold text-white shadow-xl transition hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
            >
              {loading
                ? "Masuk..."
                : "Masuk Aman"}

              <ArrowRight size={18} />
            </button>

            {/* Footer */}
            <p className="mt-8 text-center text-sm text-slate-500">
              Belum punya akun?{" "}
              <Link
                href="/register"
                className="font-semibold text-slate-900"
              >
                Daftar Akun
              </Link>
            </p>
          </form>
        </div>
      </section>
    </main>
  );
}