// app/(user)/my-reports/page.tsx

"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import UserNavbar from "@/components/layout/user-navbar";

import {
  Search,
  MapPinned,
  Clock3,
  Eye,
  Plus,
  X,
  UploadCloud,
  ImagePlus,
} from "lucide-react";
import ReportDetailModal from "@/components/report-detail-modal";

const SelectLocationMap = dynamic(
  () => import("@/components/maps/select-location-map"),
  {
    ssr: false,
  }
);

export default function MyReportsPage() {
  const [openModal, setOpenModal] = useState(false);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // New report form states
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Infrastructure");
  const [description, setDescription] = useState("");
  const [locationText, setLocationText] = useState("");
  const [latitude, setLatitude] = useState(-6.2);
  const [longitude, setLongitude] = useState(106.816666);
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadReports = (userId: number) => {
    fetch(`http://localhost:5000/api/reports?citizenId=${userId}`)
      .then((r) => r.json())
      .then((data) => {
        setReports(data);
        setLoading(false);
      })
      .catch((e) => {
        console.error(e);
        setLoading(false);
      });
  };

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      loadReports(parsedUser.id);
    }
  }, []);

  const handleLocationSelect = (lat: number, lng: number) => {
    setLatitude(lat);
    setLongitude(lng);
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const formData = new FormData();
    formData.append("image", file);

    try {
      setUploading(true);
      const token = localStorage.getItem("token");

      const response = await fetch("http://localhost:5000/api/reports/upload-image", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) {
        alert(data.message || "Failed to upload image");
        return;
      }

      setImageUrl(data.imageUrl);
      alert("Gambar berhasil di-upload!");
    } catch (error) {
      console.error(error);
      alert("Error uploading image");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !locationText) {
      alert("Mohon lengkapi semua kolom input!");
      return;
    }

    try {
      setSubmitting(true);
      const token = localStorage.getItem("token");

      const response = await fetch("http://localhost:5000/api/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          category,
          description,
          location: locationText,
          latitude,
          longitude,
          image: imageUrl,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        alert(data.message || "Gagal membuat laporan");
        return;
      }

      alert("Laporan Anda berhasil dikirim ke Request Report Admin!");
      setOpenModal(false);

      // Reset form
      setTitle("");
      setCategory("Infrastructure");
      setDescription("");
      setLocationText("");
      setImageUrl("");

      // Reload reports
      if (user) {
        loadReports(user.id);
      }
    } catch (error) {
      console.error(error);
      alert("Error submitting report");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredReports = reports.filter((r) =>
    r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-[#f8fafc] pb-10">
      <UserNavbar />

      <section className="mx-auto max-w-7xl px-6 py-10">
        {/* Header */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
              Laporan Pribadi
            </p>

            <h1 className="mt-4 text-5xl font-black tracking-tight text-slate-900">
              Laporan Saya
            </h1>

            <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-500">
              Cari dan kelola laporan yang telah Anda ajukan ke platform kotamadya.
            </p>
          </div>

          {/* New Report Button */}
          <button
            onClick={() => setOpenModal(true)}
            className="flex items-center gap-2 rounded-2xl bg-slate-900 px-7 py-4 font-semibold text-white shadow-xl transition hover:bg-slate-800 cursor-pointer"
          >
            <Plus size={20} />
            Buat Laporan Baru
          </button>
        </div>

        {/* Search */}
        <div className="mt-10 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
          <Search size={22} className="text-slate-400" />

          <input
            type="text"
            placeholder="Cari laporan Anda..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent outline-none"
          />
        </div>

        {/* Reports */}
        {loading ? (
          <div className="mt-10 text-center py-10 text-slate-500 font-semibold">
            Memuat laporan Anda...
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="mt-10 text-center py-16 rounded-[36px] border border-dashed border-slate-200 bg-white text-slate-400 font-semibold">
            Tidak ditemukan laporan yang cocok dengan pencarian Anda.
          </div>
        ) : (
          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            {filteredReports.map((report) => (
              <div
                key={report.id}
                className="overflow-hidden rounded-[36px] border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
              >
                {/* Image */}
                <div className="relative h-[250px] overflow-hidden bg-slate-100">
                  {report.image ? (
                    <img
                      src={report.image}
                      alt={report.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-slate-400 bg-slate-100">
                      <MapPinned size={48} />
                    </div>
                  )}

                  <div className="absolute right-5 top-5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-lg">
                    {report.status === "Approved" ? "Disetujui" : report.status === "Pending" ? "Tertunda" : "Ditolak"}
                  </div>
                </div>

                {/* Content */}
                <div className="p-7">
                  <div className="flex items-center gap-4">
                    {user?.avatar ? (
                      <img
                        src={user.avatar}
                        alt={report.citizenName}
                        className="h-14 w-14 rounded-full object-cover shadow-sm"
                      />
                    ) : (
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-900 text-lg font-bold text-white uppercase shadow-sm">
                        {report.citizenName?.charAt(0) || "U"}
                      </div>
                    )}

                    <div>
                      <h3 className="font-bold text-slate-900">
                        {report.citizenName}
                      </h3>

                      <p className="text-sm text-slate-500">
                        {report.category === "Infrastructure" ? "Infrastruktur" :
                         report.category === "Public Safety" ? "Keamanan Publik" :
                         report.category === "Sanitation" ? "Sanitasi" :
                         report.category === "Transportation" ? "Transportasi" :
                         report.category === "Utilities" ? "Layanan Publik" :
                         report.category === "Disaster / Emergency" ? "Bencana / Darurat" :
                         report.category === "Urgent Cases" ? "Kasus Mendesak" : report.category}
                      </p>
                    </div>
                  </div>

                  <h2 className="mt-6 text-3xl font-black leading-tight text-slate-900">
                    {report.title}
                  </h2>

                  <p className="mt-4 leading-8 text-slate-500 line-clamp-3">
                    {report.description}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-5 text-sm text-slate-500">
                    <div className="flex items-center gap-2">
                      <MapPinned size={16} />
                      {report.location}
                    </div>

                    <div className="flex items-center gap-2">
                      <Clock3 size={16} />
                      {new Date(report.createdAt).toLocaleDateString()}
                    </div>
                  </div>

                  <div className="mt-8 flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-400">
                      {report.id}
                    </p>

                    <button
                      onClick={() => setSelectedReportId(report.id)}
                      className="flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 font-semibold text-white shadow-lg cursor-pointer"
                    >
                      <Eye size={18} />
                      Lihat Detail
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* MODAL */}
      {selectedReportId && (
        <ReportDetailModal
          reportId={selectedReportId}
          onClose={() => setSelectedReportId(null)}
        />
      )}
      {openModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-5 backdrop-blur-sm">
          <div className="relative max-h-[95vh] w-full max-w-3xl overflow-y-auto rounded-[40px] bg-white p-8 shadow-2xl">
            {/* Close */}
            <button
              onClick={() => setOpenModal(false)}
              className="absolute right-6 top-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 transition hover:bg-slate-200 cursor-pointer"
            >
              <X size={22} />
            </button>

            {/* Header */}
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
                Laporan Publik Baru
              </p>

              <h2 className="mt-4 text-5xl font-black tracking-tight text-slate-900">
                Buat Laporan
              </h2>

              <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-500">
                Laporkan masalah infrastruktur publik dan masalah sipil langsung ke sistem pemerintah daerah.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="mt-10">
              {/* Report Title */}
              <div>
                <label className="mb-3 block text-sm font-semibold text-slate-700">
                  Judul Laporan
                </label>

                <input
                  type="text"
                  required
                  placeholder="Lampu lalu lintas rusak di persimpangan jalan..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 px-5 py-4 outline-none transition focus:border-slate-900"
                />
              </div>

              {/* Category */}
              <div className="mt-6">
                <label className="mb-3 block text-sm font-semibold text-slate-700">
                  Kategori
                </label>

                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 px-5 py-4 outline-none transition focus:border-slate-900 bg-white"
                >
                  <option value="Infrastructure">Infrastruktur</option>
                  <option value="Public Safety">Keamanan Publik</option>
                  <option value="Sanitation">Sanitasi</option>
                  <option value="Transportation">Transportasi</option>
                  <option value="Utilities">Utilitas / Layanan Publik</option>
                  <option value="Disaster / Emergency">Bencana / Darurat</option>
                  <option value="Urgent Cases">Kasus Mendesak</option>
                </select>
              </div>

              {/* Description */}
              <div className="mt-6">
                <label className="mb-3 block text-sm font-semibold text-slate-700">
                  Deskripsi Laporan
                </label>

                <textarea
                  rows={6}
                  required
                  placeholder="Jelaskan masalah secara rinci..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 px-5 py-4 outline-none transition focus:border-slate-900"
                />
              </div>

              {/* Location */}
              <div className="mt-6">
                <label className="mb-3 block text-sm font-semibold text-slate-700">
                  Lokasi / Peta
                </label>

                <div className="flex items-center gap-3 rounded-2xl border border-slate-200 px-5 py-4 mb-4">
                  <MapPinned
                    size={20}
                    className="text-slate-400"
                  />

                  <input
                    type="text"
                    required
                    placeholder="Masukkan lokasi kejadian (misal: Jl. Mawar)..."
                    value={locationText}
                    onChange={(e) => setLocationText(e.target.value)}
                    className="w-full bg-transparent outline-none"
                  />
                </div>

                <p className="text-xs font-semibold text-slate-400 mb-2">
                  Tandai titik lokasi kejadian di peta di bawah ini:
                </p>

                {/* LEAFLET MAP */}
                <div className="overflow-hidden rounded-[28px] border border-slate-200">
                  <SelectLocationMap onLocationSelect={handleLocationSelect} />
                </div>

                <p className="text-[11px] text-slate-400 mt-2 ml-1">
                  Koordinat terpilih: {latitude.toFixed(6)}, {longitude.toFixed(6)}
                </p>
              </div>

              {/* Upload */}
              <div className="mt-6">
                <label className="mb-3 block text-sm font-semibold text-slate-700">
                  Unggah Gambar Bukti
                </label>

                <input
                  type="file"
                  id="evidence-image-input"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />

                <div className="rounded-[32px] border border-dashed border-slate-300 bg-slate-50 p-10">
                  <div className="flex flex-col items-center text-center">
                    <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-slate-900 text-white shadow-xl">
                      <UploadCloud size={36} />
                    </div>

                    <h3 className="mt-6 text-2xl font-black text-slate-900">
                      Unggah Bukti Foto
                    </h3>

                    {imageUrl ? (
                      <div className="mt-4">
                        <img
                          src={imageUrl}
                          alt="Evidence preview"
                          className="max-h-[150px] rounded-2xl object-cover shadow-md border border-slate-200"
                        />
                        <p className="mt-2 text-xs font-semibold text-green-600">
                          Gambar siap di-upload!
                        </p>
                      </div>
                    ) : (
                      <p className="mt-3 max-w-md leading-7 text-slate-500">
                        Unggah foto atau bukti pendukung yang berkaitan dengan masalah yang dilaporkan.
                      </p>
                    )}

                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => document.getElementById("evidence-image-input")?.click()}
                      className="mt-6 flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-4 font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100 cursor-pointer"
                    >
                      <ImagePlus size={18} />
                      {uploading ? "Mengunggah..." : "Pilih Gambar"}
                    </button>
                  </div>
                </div>
              </div>

              {/* Submit */}
              <div className="mt-10 flex items-center justify-end gap-4">
                <button
                  type="button"
                  onClick={() => setOpenModal(false)}
                  className="rounded-2xl border border-slate-200 px-6 py-4 font-medium text-slate-700 transition hover:bg-slate-100 cursor-pointer"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={submitting || uploading}
                  className="rounded-2xl bg-slate-900 px-7 py-4 font-semibold text-white shadow-xl transition hover:bg-slate-800 cursor-pointer disabled:opacity-50"
                >
                  {submitting ? "Mengirim..." : "Kirim Laporan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}