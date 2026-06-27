// app/(auth)/register/page.tsx

"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  User2,
  Mail,
  LockKeyhole,
  BadgeCheck,
  ArrowRight,
} from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    nik: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegister = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message);
        return;
      }

      alert("Register berhasil!");

      router.push("/login");
    } catch (error) {
      console.log(error);
      alert("Kesalahan Server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen overflow-hidden bg-[#f8fafc]">
      {/* Background */}
      <div className="absolute left-[-120px] top-[-120px] h-[300px] w-[300px] rounded-full bg-slate-300/30 blur-3xl" />

      <div className="absolute bottom-[-120px] right-[-120px] h-[300px] w-[300px] rounded-full bg-slate-400/20 blur-3xl" />

      {/* Left */}
      <section className="hidden flex-1 flex-col justify-between bg-slate-900 p-14 text-white lg:flex">
        <div>
          <h1 className="text-3xl font-black tracking-tight">
            CivicReport
          </h1>
        </div>

        <div className="max-w-xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2">
            <BadgeCheck
              size={18}
              className="text-green-400"
            />

            <span className="text-sm text-slate-200">
              Pendaftaran Warga Terverifikasi
            </span>
          </div>

          <h2 className="text-6xl font-black leading-tight tracking-tight">
            Membangun komunitas yang lebih pintar bersama-sama.
          </h2>

          <p className="mt-8 text-lg leading-8 text-slate-300">
            Daftarkan akun warga Anda dan berkontribusi pada pemantauan infrastruktur publik yang transparan.
          </p>
        </div>

        <div className="rounded-[32px] border border-white/10 bg-white/5 p-8 backdrop-blur-xl">
          <p className="text-sm leading-7 text-slate-300">
            “Ribuan warga aktif menggunakan CivicReport untuk memperbaiki infrastruktur kota dan layanan publik.”
          </p>

          <div className="mt-6">
            <h4 className="font-semibold">
              Michael Carter
            </h4>

            <p className="text-sm text-slate-400">
              Manajer Operasional Komunitas
            </p>
          </div>
        </div>
      </section>

      {/* Right */}
      <section className="relative flex flex-1 items-center justify-center px-6 py-16">
        <div className="w-full max-w-lg">
          {/* Header */}
          <div className="mb-10 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-slate-900 text-white shadow-xl">
              <User2 size={36} />
            </div>

            <h1 className="mt-8 text-5xl font-black tracking-tight text-slate-900">
              Buat Akun
            </h1>

            <p className="mt-4 text-lg leading-8 text-slate-500">
              Bergabunglah dengan platform keterlibatan warga modern hari ini.
            </p>
          </div>

          {/* Form */}
          <form
            onSubmit={handleRegister}
            className="rounded-[36px] border border-slate-200 bg-white p-8 shadow-xl"
          >
            {/* Name */}
            <div>
              <label className="mb-3 block text-sm font-semibold text-slate-700">
                Nama Lengkap
              </label>

              <div className="flex items-center gap-3 rounded-2xl border border-slate-200 px-5 py-4 focus-within:border-slate-900">
                <User2
                  size={20}
                  className="text-slate-400"
                />

                <input
                  type="text"
                  name="name"
                  placeholder="Budi Santoso"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full bg-transparent outline-none"
                />
              </div>
            </div>

            {/* Email */}
            <div className="mt-6">
              <label className="mb-3 block text-sm font-semibold text-slate-700">
                Alamat Email
              </label>

              <div className="flex items-center gap-3 rounded-2xl border border-slate-200 px-5 py-4 focus-within:border-slate-900">
                <Mail
                  size={20}
                  className="text-slate-400"
                />

                <input
                  type="email"
                  name="email"
                  placeholder="anda@contoh.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full bg-transparent outline-none"
                />
              </div>
            </div>

            {/* NIK */}
            <div className="mt-6">
              <label className="mb-3 block text-sm font-semibold text-slate-700">
                NIK (Nomor Induk Kependudukan)
              </label>

              <div className="flex items-center gap-3 rounded-2xl border border-slate-200 px-5 py-4 focus-within:border-slate-900">
                <BadgeCheck
                  size={20}
                  className="text-slate-400"
                />

                <input
                  type="text"
                  name="nik"
                  placeholder="16 digit nomor NIK"
                  value={formData.nik}
                  onChange={handleChange}
                  required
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
                  name="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="w-full bg-transparent outline-none"
                />
              </div>
            </div>

            {/* Terms */}
            <div className="mt-6 flex items-start gap-3 text-sm text-slate-600">
              <input type="checkbox" required className="mt-1 cursor-pointer" />

              <p>
                Saya menyetujui kebijakan privasi platform dan peraturan pelaporan warga.
              </p>
            </div>

            {/* Button */}
            <button
              type="submit"
              disabled={loading}
              className="mt-8 flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 py-4 font-semibold text-white shadow-xl transition hover:bg-slate-800 disabled:opacity-70 cursor-pointer"
            >
              {loading
                ? "Mendaftarkan Akun..."
                : "Buat Akun"}

              <ArrowRight size={18} />
            </button>

            {/* Footer */}
            <p className="mt-8 text-center text-sm text-slate-500">
              Sudah punya akun?{" "}
              <Link
                href="/login"
                className="font-semibold text-slate-900"
              >
                Masuk
              </Link>
            </p>
          </form>
        </div>
      </section>
    </main>
  );
}