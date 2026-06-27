import SuperAdminNavbar from "@/components/layout/super-admin-navbar";

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-[#f8fafc]">
      {/* NAVBAR */}
      <SuperAdminNavbar />

      {/* CONTENT */}
      <section className="px-6 py-5">
        {children}
      </section>
    </main>
  );
}