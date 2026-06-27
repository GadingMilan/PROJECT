// app/(user)/new-report/page.tsx

import UserNavbar from "@/components/layout/user-navbar";
import {
  UploadCloud,
  MapPinned,
  ImagePlus,
  ArrowRight,
} from "lucide-react";

export default function NewReportPage() {
  return (
    <main className="min-h-screen bg-[#f8fafc] pb-10">
      <UserNavbar />

      <section className="mx-auto max-w-5xl px-6 py-10">
        {/* Header */}
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
            Pelaporan Warga
          </p>

          <h1 className="mt-4 text-5xl font-black tracking-tight text-slate-900">
            Ajukan Laporan Baru
          </h1>

          <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-500">
            Kirimkan masalah infrastruktur, masalah keamanan publik,
            masalah sanitasi, dan insiden sipil lainnya langsung
            ke otoritas setempat.
          </p>
        </div>

        {/* Form */}
        <form className="mt-12 rounded-[40px] border border-slate-200 bg-white p-8 shadow-xl">
          {/* Top Inputs */}
          <div className="grid gap-6 md:grid-cols-2">
            {/* Title */}
            <div>
              <label className="mb-3 block text-sm font-semibold text-slate-700">
                Judul Laporan
              </label>

              <input
                type="text"
                placeholder="Lampu lalu lintas rusak di persimpangan jalan..."
                className="w-full rounded-2xl border border-slate-200 px-5 py-4 outline-none transition focus:border-slate-900"
              />
            </div>

            {/* Category */}
            <div>
              <label className="mb-3 block text-sm font-semibold text-slate-700">
                Kategori
              </label>

              <select className="w-full rounded-2xl border border-slate-200 px-5 py-4 outline-none transition focus:border-slate-900">
                <option value="Infrastructure">Infrastruktur</option>
                <option value="Public Safety">Keamanan Publik</option>
                <option value="Sanitation">Sanitasi</option>
                <option value="Transportation">Transportasi</option>
                <option value="Utilities">Utilitas / Layanan Publik</option>
              </select>
            </div>
          </div>

          {/* Location */}
          <div className="mt-6">
            <label className="mb-3 block text-sm font-semibold text-slate-700">
              Lokasi Kejadian
            </label>

            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 px-5 py-4 focus-within:border-slate-900">
              <MapPinned size={20} className="text-slate-400" />

              <input
                type="text"
                placeholder="Masukkan lokasi atau distrik..."
                className="w-full bg-transparent outline-none"
              />
            </div>
          </div>

          {/* Description */}
          <div className="mt-6">
            <label className="mb-3 block text-sm font-semibold text-slate-700">
              Deskripsi Lengkap
            </label>

            <textarea
              rows={8}
              placeholder="Berikan detail lengkap mengenai masalah, area yang terdampak, dan tingkat urgensi..."
              className="w-full rounded-2xl border border-slate-200 px-5 py-4 outline-none transition focus:border-slate-900"
            />
          </div>

          {/* Upload */}
          <div className="mt-8 rounded-[32px] border border-dashed border-slate-300 bg-slate-50 p-10">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-slate-900 text-white shadow-xl">
                <UploadCloud size={36} />
              </div>

              <h2 className="mt-6 text-2xl font-black text-slate-900">
                Unggah Bukti Pendukung
              </h2>

              <p className="mt-3 max-w-xl leading-7 text-slate-500">
                Unggah foto, tangkapan layar, atau dokumentasi PDF
                terkait dengan masalah sipil yang dilaporkan.
              </p>

              <button
                type="button"
                className="mt-6 flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-4 font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100"
              >
                <ImagePlus size={18} />
                Pilih File
              </button>
            </div>
          </div>

          {/* Priority */}
          <div className="mt-8">
            <label className="mb-4 block text-sm font-semibold text-slate-700">
              Tingkat Prioritas
            </label>

            <div className="grid gap-4 md:grid-cols-3">
              <button
                type="button"
                className="rounded-2xl border border-slate-200 bg-white px-5 py-5 text-left transition hover:border-green-500 hover:bg-green-50"
              >
                <h3 className="font-bold text-slate-900">
                  Rendah
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Masalah kecil tanpa bahaya langsung.
                </p>
              </button>

              <button
                type="button"
                className="rounded-2xl border border-yellow-400 bg-yellow-50 px-5 py-5 text-left"
              >
                <h3 className="font-bold text-slate-900">
                  Sedang
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Memerlukan perhatian pemerintah daerah segera.
                </p>
              </button>

              <button
                type="button"
                className="rounded-2xl border border-slate-200 bg-white px-5 py-5 text-left transition hover:border-red-500 hover:bg-red-50"
              >
                <h3 className="font-bold text-slate-900">
                  Tinggi
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Masalah mendesak yang mempengaruhi keselamatan publik.
                </p>
              </button>
            </div>
          </div>

          {/* Submit */}
          <button className="mt-10 flex items-center gap-2 rounded-2xl bg-slate-900 px-8 py-5 font-semibold text-white shadow-xl transition hover:bg-slate-800">
            Kirim Laporan
            <ArrowRight size={18} />
          </button>
        </form>
      </section>
    </main>
  );
}