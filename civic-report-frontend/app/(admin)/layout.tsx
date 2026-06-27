// app/(admin)/admin/layout.tsx

import AdminNavbar from "@/components/layout/admin-navbar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-[#f8fafc]">
      <AdminNavbar />

      <section className="mx-auto max-w-[1700px] px-8 py-8">
        {children}
      </section>
    </main>
  );
}