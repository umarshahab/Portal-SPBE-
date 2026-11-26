
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  ClipboardList,
  FileText,
  ShieldCheck,
  Bell,
  Menu,
  X,
} from "lucide-react";

import AppSwitcher from "../components/AppSwitcher";

const navigationItems = [
  {
    label: "Dashboard Evidence",
    path: "/evidence",
    id: "dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Evaluasi",
    path: "/evaluasi",
    id: "evaluasi",
    icon: ClipboardList,
  },
  {
    label: "Data Evidence",
    path: "/evaluasi/data-evidence",
    id: "data-evidence",
    icon: FileText,
  },
];

export default function EvidenceLayout({
  children,
  activePage,
  title,
  description,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-slate-800">
      {/* SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-slate-200/80 bg-white transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* BRAND */}
        <div className="flex h-[76px] items-center gap-3 border-b border-slate-100 px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#193b91] text-white">
            <ShieldCheck size={21} strokeWidth={2.1} />
          </div>

          <div>
            <h2 className="text-[15px] font-bold tracking-tight text-slate-900">
              PEMDI DUMAI
            </h2>
            <p className="mt-0.5 text-[10px] tracking-wide text-slate-400">
              Evidence Management
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Tutup menu"
            className="ml-auto rounded-lg p-2 text-slate-400 hover:bg-slate-100 lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        {/* NAVIGATION */}
        <div className="flex-1 overflow-y-auto px-4 py-7">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.13em] text-slate-400">
            Menu Utama
          </p>

          <nav className="space-y-1">
            {navigationItems.map((item) => {
              const Icon = item.icon;

              const isActive =
                activePage === item.id ||
                location.pathname === item.path;

              return (
                <Link
                  key={item.id}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-3 text-[13px] transition ${
                    isActive
                      ? "bg-[#eef3ff] font-semibold text-[#193b91]"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Icon size={18} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* USER */}
        <div className="border-t border-slate-100 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-slate-50/80 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#193b91] text-xs font-semibold text-white">
              A
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-slate-800">
                Administrator
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Pemerintah Kota Dumai
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* MOBILE OVERLAY */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Tutup menu"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/30 lg:hidden"
        />
      )}

      {/* MAIN */}
      <div className="min-h-screen lg:ml-[260px]">
        {/* HEADER */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/95 px-5 backdrop-blur-md md:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={20} />
            </button>

            <div>
              <h1 className="text-[15px] font-bold tracking-tight text-slate-900">
                {title}
              </h1>

              <p className="mt-0.5 hidden text-[11px] text-slate-400 sm:block">
                {description || "Sistem Pengelolaan Evidence PEMDI"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-4">
            <AppSwitcher />

            <button
              type="button"
              aria-label="Notifikasi"
              className="relative rounded-lg p-2.5 text-slate-500 transition hover:bg-slate-100"
            >
              <Bell size={19} />
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-red-500" />
            </button>

            <div className="hidden h-8 w-px bg-slate-200 sm:block" />

            <div className="hidden text-right sm:block">
              <p className="text-[13px] font-semibold text-slate-800">
                Administrator
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Pemerintah Kota Dumai
              </p>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        {children}
      </div>
    </div>
  );
}
