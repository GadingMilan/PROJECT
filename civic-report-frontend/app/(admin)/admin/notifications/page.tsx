// app/(admin)/admin/notifications/page.tsx

"use client";

import {
  Bell,
  CheckCircle2,
  Clock3,
  FileWarning,
  ShieldAlert,
  TriangleAlert,
} from "lucide-react";

const notifications = [
  {
    title: "Urgent Flood Incident Reported",
    description:
      "A severe flooding incident has been reported in Bekasi residential district.",
    type: "urgent",
    time: "2 minutes ago",
  },
  {
    title: "Infrastructure Report Approved",
    description:
      "Road damage report has been approved and forwarded to field officers.",
    type: "success",
    time: "10 minutes ago",
  },
  {
    title: "Pending Verification Required",
    description:
      "Traffic signal malfunction report requires administrator verification.",
    type: "warning",
    time: "25 minutes ago",
  },
  {
    title: "Municipality System Update",
    description:
      "Realtime monitoring dashboard has been successfully updated.",
    type: "info",
    time: "1 hour ago",
  },
];

export default function AdminNotificationsPage() {
  return (
    <section className="mx-auto max-w-7xl">
      {/* HEADER */}
      <div className="flex flex-col gap-8 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
            Realtime Activity Center
          </p>

          <h1 className="mt-4 text-6xl font-black tracking-tight text-slate-900">
            Notifications
          </h1>

          <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-500">
            Track municipality alerts, report updates, emergency
            incidents, and realtime administrator activities.
          </p>
        </div>

        {/* ALERT CARD */}
        <div className="overflow-hidden rounded-[32px] bg-gradient-to-br from-red-500 to-orange-500 p-8 text-white shadow-2xl">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl bg-white/20 p-4 backdrop-blur-xl">
              <Bell size={28} />
            </div>

            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-red-100">
                Emergency Alerts
              </p>

              <h2 className="mt-2 text-5xl font-black">
                14 Active
              </h2>
            </div>
          </div>

          <p className="mt-6 max-w-md leading-8 text-red-100">
            Multiple urgent incidents require municipality
            attention and realtime monitoring.
          </p>
        </div>
      </div>

      {/* STATS */}
      <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[32px] border border-red-200 bg-red-50 p-7">
          <div className="rounded-2xl bg-red-500 p-4 text-white w-fit">
            <ShieldAlert size={26} />
          </div>

          <h2 className="mt-6 text-5xl font-black text-slate-900">
            14
          </h2>

          <p className="mt-2 text-slate-600">
            Critical Alerts
          </p>
        </div>

        <div className="rounded-[32px] border border-green-200 bg-green-50 p-7">
          <div className="rounded-2xl bg-green-500 p-4 text-white w-fit">
            <CheckCircle2 size={26} />
          </div>

          <h2 className="mt-6 text-5xl font-black text-slate-900">
            241
          </h2>

          <p className="mt-2 text-slate-600">
            Completed Actions
          </p>
        </div>

        <div className="rounded-[32px] border border-orange-200 bg-orange-50 p-7">
          <div className="rounded-2xl bg-orange-500 p-4 text-white w-fit">
            <Clock3 size={26} />
          </div>

          <h2 className="mt-6 text-5xl font-black text-slate-900">
            84
          </h2>

          <p className="mt-2 text-slate-600">
            Pending Reviews
          </p>
        </div>

        <div className="rounded-[32px] border border-blue-200 bg-blue-50 p-7">
          <div className="rounded-2xl bg-blue-500 p-4 text-white w-fit">
            <FileWarning size={26} />
          </div>

          <h2 className="mt-6 text-5xl font-black text-slate-900">
            1,248
          </h2>

          <p className="mt-2 text-slate-600">
            Total Activities
          </p>
        </div>
      </div>

      {/* NOTIFICATION LIST */}
      <div className="mt-10 space-y-6">
        {notifications.map((item, index) => {
          const isUrgent = item.type === "urgent";
          const isSuccess = item.type === "success";
          const isWarning = item.type === "warning";

          return (
            <div
              key={index}
              className="rounded-[36px] border border-slate-200 bg-white p-8 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
            >
              <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
                {/* LEFT */}
                <div className="flex items-start gap-5">
                  <div
                    className={`rounded-3xl p-5 text-white shadow-lg ${
                      isUrgent
                        ? "bg-red-500"
                        : isSuccess
                        ? "bg-green-500"
                        : isWarning
                        ? "bg-orange-500"
                        : "bg-blue-500"
                    }`}
                  >
                    {isUrgent ? (
                      <ShieldAlert size={30} />
                    ) : isSuccess ? (
                      <CheckCircle2 size={30} />
                    ) : isWarning ? (
                      <TriangleAlert size={30} />
                    ) : (
                      <Bell size={30} />
                    )}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-3xl font-black text-slate-900">
                        {item.title}
                      </h2>

                      <span
                        className={`rounded-full px-4 py-2 text-sm font-bold ${
                          isUrgent
                            ? "bg-red-100 text-red-700"
                            : isSuccess
                            ? "bg-green-100 text-green-700"
                            : isWarning
                            ? "bg-orange-100 text-orange-700"
                            : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {item.type}
                      </span>
                    </div>

                    <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-500">
                      {item.description}
                    </p>

                    <p className="mt-5 text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
                      {item.time}
                    </p>
                  </div>
                </div>

                {/* BUTTON */}
                <button className="rounded-2xl bg-slate-900 px-6 py-4 font-semibold text-white shadow-xl transition hover:bg-slate-800">
                  View Details
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}