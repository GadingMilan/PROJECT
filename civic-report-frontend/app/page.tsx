// app/page.tsx

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  MapPinned,
  BellRing,
  ShieldCheck,
} from "lucide-react";

const features = [
  {
    title: "Real-time Tracking",
    description:
      "Monitor report progress transparently from submission to resolution.",
    icon: BellRing,
  },
  {
    title: "Interactive Maps",
    description:
      "View civic incidents and infrastructure problems directly on live maps.",
    icon: MapPinned,
  },
  {
    title: "Secure Civic Platform",
    description:
      "Protected citizen reporting system with verified government access.",
    icon: ShieldCheck,
  },
];

const stats = [
  {
    title: "Reports Resolved",
    value: "15K+",
  },
  {
    title: "Average Resolution",
    value: "3.2 Days",
  },
  {
    title: "Transparent Data",
    value: "100%",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#f8fafc]">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          {/* Logo */}
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900">
              CivicReport
            </h1>
          </div>

          {/* Menu */}
          <div className="hidden items-center gap-8 md:flex">
            <Link
              href="#about"
              className="text-sm font-medium text-slate-600 transition hover:text-slate-900"
            >
              About
            </Link>

            <Link
              href="#features"
              className="text-sm font-medium text-slate-600 transition hover:text-slate-900"
            >
              Features
            </Link>

            <Link
              href="#join"
              className="text-sm font-medium text-slate-600 transition hover:text-slate-900"
            >
              Join
            </Link>
          </div>

          {/* Auth Buttons */}
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-2xl px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Login
            </Link>

            <Link
              href="/register"
              className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-slate-800"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section id="about" className="relative overflow-hidden">
        {/* Background Blur */}
        <div className="absolute left-[-100px] top-[-100px] h-[300px] w-[300px] rounded-full bg-slate-300/30 blur-3xl" />

        <div className="absolute bottom-[-100px] right-[-100px] h-[300px] w-[300px] rounded-full bg-slate-400/20 blur-3xl" />

        <div className="mx-auto grid max-w-7xl items-center gap-16 px-6 py-24 lg:grid-cols-2">
          {/* Left */}
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 shadow-sm">
              <CheckCircle2 size={18} className="text-green-500" />

              <span className="text-sm font-medium text-slate-700">
                Trusted Municipal Reporting Platform
              </span>
            </div>

            <h1 className="text-5xl font-black leading-tight tracking-tight text-slate-900 md:text-7xl">
              Report issues in your neighborhood.
            </h1>

            <p className="mt-8 max-w-2xl text-lg leading-8 text-slate-500">
              Help build a cleaner, safer, and smarter city through transparent
              civic reporting. Submit complaints, monitor progress, and engage
              directly with local authorities in real-time.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                href="/register"
                className="flex items-center gap-2 rounded-2xl bg-slate-900 px-7 py-4 font-semibold text-white shadow-xl transition hover:bg-slate-800"
              >
                File a Report
                <ArrowRight size={18} />
              </Link>

              <Link href="/register" className="rounded-2xl border border-slate-200 bg-white px-7 py-4 font-semibold text-slate-700 transition hover:bg-slate-100">
                Learn More
              </Link>
            </div>

            {/* Stats */}
            <div className="mt-14 flex flex-wrap gap-10">
              {stats.map((stat) => (
                <div key={stat.title}>
                  <h2 className="text-4xl font-black text-slate-900">
                    {stat.value}
                  </h2>

                  <p className="mt-2 text-slate-500">
                    {stat.title}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Card */}
          <div className="relative">
            <div className="rounded-[36px] border border-slate-200 bg-white p-8 shadow-2xl">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-400">
                    Active Report
                  </p>

                  <h3 className="mt-2 text-2xl font-black text-slate-900">
                    Deep Pothole on Elm Street
                  </h3>
                </div>

                <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-700">
                  Resolved
                </span>
              </div>

              {/* Description */}
              <div className="mt-8 rounded-3xl bg-slate-50 p-6">
                <p className="leading-7 text-slate-600">
                  A severe pothole affecting traffic flow near the downtown
                  intersection has been successfully repaired after citizen
                  reports and municipal review.
                </p>
              </div>

              {/* Timeline */}
              <div className="mt-8 space-y-5">
                <div className="flex items-start gap-4">
                  <div className="mt-1 h-3 w-3 rounded-full bg-slate-900" />

                  <div>
                    <h4 className="font-semibold text-slate-900">
                      Report Submitted
                    </h4>

                    <p className="mt-1 text-sm text-slate-500">
                      Citizen uploaded issue evidence and location details.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="mt-1 h-3 w-3 rounded-full bg-slate-900" />

                  <div>
                    <h4 className="font-semibold text-slate-900">
                      Under Review
                    </h4>

                    <p className="mt-1 text-sm text-slate-500">
                      Infrastructure department assigned repair team.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="mt-1 h-3 w-3 rounded-full bg-green-500" />

                  <div>
                    <h4 className="font-semibold text-slate-900">
                      Issue Resolved
                    </h4>

                    <p className="mt-1 text-sm text-slate-500">
                      Repair completed and confirmed by city officials.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Badge */}
            <div className="absolute -bottom-6 -left-6 rounded-3xl bg-slate-900 px-6 py-5 text-white shadow-2xl">
              <h3 className="text-3xl font-black">
                15K+
              </h3>

              <p className="mt-1 text-sm text-slate-300">
                Reports Successfully Resolved
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-6 py-24">
        <div className="text-center">
          <p className="font-semibold uppercase tracking-[0.2em] text-slate-400">
            Features
          </p>

          <h2 className="mt-5 text-5xl font-black tracking-tight text-slate-900">
            Empowering Modern Citizenship
          </h2>

          <p className="mx-auto mt-6 max-w-3xl text-lg leading-8 text-slate-500">
            Streamline communication between residents and local authorities
            through a transparent and efficient digital infrastructure.
          </p>
        </div>

        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-900 text-white">
                  <Icon size={28} />
                </div>

                <h3 className="mt-8 text-2xl font-bold text-slate-900">
                  {feature.title}
                </h3>

                <p className="mt-4 leading-8 text-slate-500">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section id="join" className="px-6 pb-24">
        <div className="mx-auto max-w-7xl rounded-[40px] bg-slate-900 px-10 py-20 text-center text-white">
          <h2 className="text-5xl font-black tracking-tight">
            Ready to improve your city?
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-slate-300">
            Join thousands of active citizens helping governments maintain
            infrastructure transparently and efficiently.
          </p>

          <Link
            href="/register"
            className="mt-10 inline-flex items-center gap-2 rounded-2xl bg-white px-8 py-4 font-semibold text-slate-900 shadow-xl"
          >
            Create Account
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-6 py-10 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-black text-slate-900">
              CivicReport
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Civic Reporting & Municipal Transparency Platform
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-sm text-slate-500">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Accessibility</a>
            <a href="#">Contact Support</a>
          </div>
        </div>
      </footer>
    </main>
  );
}