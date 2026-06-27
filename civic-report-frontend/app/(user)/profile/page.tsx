"use client";

import { useEffect, useState } from "react";

import {
  User2,
  Mail,
  Phone,
  MapPinned,
} from "lucide-react";

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  phone?: string;
  address?: string;
}

interface UpdateResponse {
  message: string;
  user: User;
}

export default function ProfilePage() {
  const [user, setUser] =
    useState<User | null>(null);

  const [name, setName] =
    useState<string>("");

  const [phone, setPhone] =
    useState<string>("");

  const [address, setAddress] =
    useState<string>("");

  // LOAD USER
  useEffect(() => {
  const storedUser =
    localStorage.getItem("user");

  if (storedUser) {
    const parsedUser: User =
      JSON.parse(storedUser);

    queueMicrotask(() => {
      setUser(parsedUser);

      setName(parsedUser.name);

      setPhone(
        parsedUser.phone || ""
      );

      setAddress(
        parsedUser.address || ""
      );
    });
  }
}, []);

  // SAVE PROFILE
  const handleSave = async () => {
    if (!user) return;

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/update-profile",
        {
          method: "PUT",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            email: user.email,
            name,
            phone,
            address,
          }),
        }
      );

      const data: UpdateResponse =
        await response.json();

      if (!response.ok) {
        alert(data.message);

        return;
      }

      // UPDATE STATE
      setUser(data.user);

      // UPDATE LOCAL STORAGE
      localStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

      // TRIGGER CUSTOM EVENT FOR REAL-TIME SYNC
      window.dispatchEvent(new Event("profile_updated"));

      alert("Profil berhasil diperbarui!");
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="rounded-[32px] border border-slate-200 bg-white p-7 shadow-sm">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-slate-900">
            Informasi Pribadi
          </h2>

          <p className="mt-2 text-slate-500">
            Perbarui detail akun warga Anda.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="rounded-2xl bg-slate-900 px-6 py-3 font-semibold text-white shadow-lg"
        >
          Simpan Perubahan
        </button>
      </div>

      {/* FORM */}
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {/* NAME */}
        <div>
          <label className="mb-3 block text-sm font-semibold text-slate-700">
            Nama Lengkap
          </label>

          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 px-5 py-4">
            <User2
              size={20}
              className="text-slate-400"
            />

            <input
              type="text"
              value={name}
              onChange={(e) =>
                setName(e.target.value)
              }
              className="w-full bg-transparent outline-none"
            />
          </div>
        </div>

        {/* EMAIL */}
        <div>
          <label className="mb-3 block text-sm font-semibold text-slate-700">
            Alamat Email
          </label>

          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-100 px-5 py-4">
            <Mail
              size={20}
              className="text-slate-400"
            />

            <input
              type="email"
              value={user?.email || ""}
              disabled
              className="w-full bg-transparent outline-none"
            />
          </div>
        </div>

        {/* PHONE */}
        <div>
          <label className="mb-3 block text-sm font-semibold text-slate-700">
            Nomor Telepon
          </label>

          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 px-5 py-4">
            <Phone
              size={20}
              className="text-slate-400"
            />

            <input
              type="text"
              value={phone}
              onChange={(e) =>
                setPhone(e.target.value)
              }
              className="w-full bg-transparent outline-none"
            />
          </div>
        </div>

        {/* ADDRESS */}
        <div>
          <label className="mb-3 block text-sm font-semibold text-slate-700">
            Alamat
          </label>

          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 px-5 py-4">
            <MapPinned
              size={20}
              className="text-slate-400"
            />

            <input
              type="text"
              value={address}
              onChange={(e) =>
                setAddress(
                  e.target.value
                )
              }
              className="w-full bg-transparent outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}