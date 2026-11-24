
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  ClipboardList,
  FileText,
  FolderOpen,
  ShieldCheck,
  Database,
  CheckCircle2,
  Clock3,
  Activity,
  Layers3,
  Sparkles,
  ChartNoAxesCombined,
} from "lucide-react";

import AppSwitcher from "../components/AppSwitcher";
import { indicators, aspects } from "../data/evaluationData";

function countIndicatorFiles(indicatorEvidence) {
  if (Array.isArray(indicatorEvidence)) {
    return indicatorEvidence.length;
  }

  if (!indicatorEvidence || typeof indicatorEvidence !== "object") {
    return 0;
  }

  return Object.values(indicatorEvidence).reduce(
    (total, files) =>
      total + (Array.isArray(files) ? files.length : 0),
    0
  );
}

export default function EvidenceDashboard({ evidenceData = {} }) {
  const navigate = useNavigate();

  const summary = useMemo(() => {
    const totalFiles = Object.values(evidenceData).reduce(
      (total, indicatorEvidence) =>
        total + countIndicatorFiles(indicatorEvidence),
      0
    );

    const filledIndicators = indicators.filter(
      (indicator) =>
        countIndicatorFiles(evidenceData?.[indicator.id]) > 0
    ).length;

    const percentage =
      indicators.length > 0
        ? Math.round(
            (filledIndicators / indicators.length) * 100
          )
        : 0;

    return {
      totalFiles,
      filledIndicators,
      totalIndicators: indicators.length,
      totalAspects: aspects.length,
      percentage: Math.min(percentage, 100),
    };
  }, [evidenceData]);

  const menuItems = [
    {
      title: "Data Evidence",
      subtitle: "Document Management",
      description:
        "Lihat, cari, unggah, unduh, dan kelola seluruh dokumen pendukung indikator PEMDI.",
      icon: FolderOpen,
      color: "blue",
      path: "/evaluasi/data-evidence",
      label: "Buka Data Evidence",
      number: "01",
    },
    {
      title: "Evaluasi",
      subtitle: "Evaluation & Assessment",
      description:
        "Lihat indikator, capaian penilaian, bobot, serta detail kriteria dan persyaratan data dukung.",
      icon: ClipboardList,
      color: "violet",
      path: "/evaluasi",
      label: "Buka Evaluasi",
      number: "02",
    },
  ];

  const statistics = [
    {
      label: "Total Dokumen",
      value: summary.totalFiles,
      description: "Dokumen evidence terunggah",
      icon: FileText,
      color: "blue",
      detail: "Dokumen tersimpan",
    },
    {
      label: "Indikator Terisi",
      value: summary.filledIndicators,
      suffix: `/ ${summary.totalIndicators}`,
      description: "Indikator memiliki evidence",
      icon: CheckCircle2,
      color: "emerald",
      detail: "Indikator terdokumentasi",
    },
    {
      label: "Total Indikator",
      value: summary.totalIndicators,
      description: "Indikator evaluasi PEMDI",
      icon: Layers3,
      color: "violet",
      detail: "Indikator penilaian",
    },
    {
      label: "Total Aspek",
      value: summary.totalAspects,
      description: "Aspek penilaian PEMDI",
      icon: Database,
      color: "amber",
      detail: "Aspek evaluasi",
    },
  ];

  const colorStyles = {
    blue: {
      icon: "bg-blue-50 text-blue-600",
      accent: "group-hover:border-blue-200",
      text: "text-blue-600",
      soft: "bg-blue-50",
    },
    emerald: {
      icon: "bg-emerald-50 text-emerald-600",
      accent: "group-hover:border-emerald-200",
      text: "text-emerald-600",
      soft: "bg-emerald-50",
    },
    violet: {
      icon: "bg-violet-50 text-violet-600",
      accent: "group-hover:border-violet-200",
      text: "text-violet-600",
      soft: "bg-violet-50",
    },
    amber: {
      icon: "bg-amber-50 text-amber-600",
      accent: "group-hover:border-amber-200",
      text: "text-amber-600",
      soft: "bg-amber-50",
    },
  };

  return (
    <div className="min-h-screen bg-[#f4f6fb] text-slate-800">

      {/* HEADER */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1500px] items-center justify-between px-5 md:px-8">

          <div className="flex items-center gap-3">
            <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#244ca8] to-[#142e70] text-white shadow-lg shadow-blue-900/15">
              <ShieldCheck size={23} strokeWidth={2} />
              <span className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500" />
            </div>

            <div>
              <h1 className="text-[15px] font-extrabold tracking-tight text-slate-900">
                Portal Evidence
                <span className="ml-1.5 text-[#3159b5]">PEMDI</span>
              </h1>
              <p className="mt-0.5 text-[11px] font-medium text-slate-400">
                Pemerintah Kota Dumai
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-5">
            <AppSwitcher />

            <button
              type="button"
              aria-label="Notifikasi"
              className="relative rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            >
              <Bell size={19} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-red-500" />
            </button>

            <div className="hidden h-9 w-px bg-slate-200 sm:block" />

            <div className="hidden items-center gap-2.5 sm:flex">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eaf0ff] text-xs font-bold text-[#244ca8]">
                A
              </div>

              <div>
                <p className="text-[12px] font-bold text-slate-800">
                  Administrator
                </p>
                <p className="text-[10px] text-slate-400">
                  Pemerintah Kota Dumai
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="mx-auto max-w-[1500px] space-y-8 px-5 py-7 md:px-8 md:py-9">

        {/* HERO */}
        <section className="relative isolate overflow-hidden rounded-[24px] bg-gradient-to-br from-[#193b91] via-[#244ca8] to-[#3767c7] px-6 py-8 text-white shadow-xl shadow-blue-950/10 md:px-9 md:py-10">

          {/* Decorative background */}
          <div className="pointer-events-none absolute -right-20 -top-36 -z-10 h-[380px] w-[380px] rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-8 -top-24 -z-10 h-[280px] w-[280px] rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-40 right-[25%] -z-10 h-[320px] w-[320px] rounded-full bg-white/[0.05] blur-3xl" />

          <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_280px]">

            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 backdrop-blur-md">
                <Sparkles size={13} className="text-blue-200" />
                <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-blue-50">
                  Digital Government Platform
                </span>
              </div>

              <h2 className="max-w-2xl text-[27px] font-extrabold leading-tight tracking-tight md:text-[36px]">
                Dashboard Portal
                <span className="block text-blue-200">
                  Evidence PEMDI
                </span>
              </h2>

              <p className="mt-4 max-w-xl text-[12px] leading-6 text-blue-100/90 md:text-[13px]">
                Pusat informasi dan pengelolaan dokumen pendukung
                evaluasi Pemerintah Digital Kota Dumai. Pantau
                kelengkapan evidence dan capaian indikator dalam
                satu dashboard terintegrasi.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate("/evaluasi/data-evidence")}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-[11px] font-bold text-[#193b91] shadow-lg shadow-blue-950/10 transition hover:-translate-y-0.5 hover:bg-blue-50"
                >
                  <FolderOpen size={16} />
                  Kelola Evidence
                  <ArrowRight size={15} />
                </button>

                <button
                  type="button"
                  onClick={() => navigate("/evaluasi")}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
                >
                  <ClipboardList size={16} />
                  Lihat Evaluasi
                </button>
              </div>
            </div>

            {/* HERO PROGRESS */}
            <div className="rounded-2xl border border-white/15 bg-white/[0.10] p-5 backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-medium text-blue-100">
                    Kelengkapan Indikator
                  </p>
                  <p className="mt-1 text-[10px] text-blue-200/70">
                    Progress dokumentasi
                  </p>
                </div>

                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
                  <ChartNoAxesCombined size={18} />
                </div>
              </div>

              <div className="mt-6 flex items-end justify-between">
                <h3 className="text-[43px] font-extrabold leading-none tracking-tight">
                  {summary.percentage}
                  <span className="ml-1 text-xl text-blue-200">%</span>
                </h3>

                <span className="mb-1 text-[10px] font-medium text-blue-100">
                  {summary.filledIndicators}/{summary.totalIndicators} indikator
                </span>
              </div>

              <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/20">
                <div
                  className="h-full rounded-full bg-white transition-all duration-700"
                  style={{ width: `${summary.percentage}%` }}
                />
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-4">
                <div className="flex items-center gap-2">
                  <Activity size={14} className="text-blue-200" />
                  <span className="text-[10px] text-blue-100">
                    Status dokumentasi
                  </span>
                </div>

                <span className="rounded-full bg-white/15 px-2.5 py-1 text-[9px] font-bold text-white">
                  {summary.percentage === 100
                    ? "Lengkap"
                    : summary.percentage > 0
                      ? "Dalam Proses"
                      : "Belum Dimulai"}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION HEADING */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#3159b5]" />
                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#3159b5]">
                  Overview
                </p>
              </div>

              <h3 className="text-[19px] font-extrabold tracking-tight text-slate-900">
                Ringkasan Dashboard
              </h3>

              <p className="mt-1 text-[11px] text-slate-500">
                Informasi terkini kelengkapan dokumen dan indikator PEMDI.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="text-[10px] font-semibold text-slate-600">
                Dashboard Aktif
              </span>
            </div>
          </div>
        </section>

        {/* STATISTICS */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statistics.map((item, index) => {
            const Icon = item.icon;
            const styles = colorStyles[item.color];

            return (
              <div
                key={item.label}
                className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200/60"
              >
                <div className="flex items-start justify-between">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${styles.icon}`}>
                    <Icon size={21} strokeWidth={1.9} />
                  </div>

                  <span className="text-[10px] font-bold tabular-nums text-slate-300">
                    0{index + 1}
                  </span>
                </div>

                <p className="mt-5 text-[11px] font-medium text-slate-500">
                  {item.label}
                </p>

                <div className="mt-1 flex items-baseline gap-1.5">
                  <h4 className="text-[30px] font-extrabold tracking-tight text-slate-900">
                    {item.value}
                  </h4>

                  {item.suffix && (
                    <span className="text-[12px] font-semibold text-slate-400">
                      {item.suffix}
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                  <span className={`h-1.5 w-1.5 rounded-full ${styles.text.replace("text-", "bg-")}`} />
                  <p className="text-[10px] text-slate-400">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </section>

        {/* PROGRESS DETAIL */}
        <section className="grid gap-5 lg:grid-cols-[1.4fr_0.8fr]">

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm md:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-[14px] font-extrabold text-slate-900">
                  Kelengkapan Evidence
                </h3>
                <p className="mt-1 text-[11px] text-slate-500">
                  Monitoring indikator yang telah memiliki dokumen pendukung.
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#3159b5]">
                <Activity size={20} />
              </div>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#f7f9fd] p-4">
                <p className="text-[10px] font-medium text-slate-500">
                  Sudah memiliki evidence
                </p>
                <p className="mt-2 text-[25px] font-extrabold text-emerald-600">
                  {summary.filledIndicators}
                </p>
                <p className="mt-1 text-[10px] text-slate-400">
                  Indikator terdokumentasi
                </p>
              </div>

              <div className="rounded-xl bg-[#f7f9fd] p-4">
                <p className="text-[10px] font-medium text-slate-500">
                  Belum memiliki evidence
                </p>
                <p className="mt-2 text-[25px] font-extrabold text-amber-600">
                  {Math.max(
                    summary.totalIndicators - summary.filledIndicators,
                    0
                  )}
                </p>
                <p className="mt-1 text-[10px] text-slate-400">
                  Indikator perlu dilengkapi
                </p>
              </div>
            </div>

            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-600">
                  Progres keseluruhan
                </span>
                <span className="text-[11px] font-extrabold tabular-nums text-[#3159b5]">
                  {summary.percentage}%
                </span>
              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#244ca8] to-[#5b86e5] transition-all duration-700"
                  style={{ width: `${summary.percentage}%` }}
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <div className="flex items-center gap-2 text-[10px] text-slate-400">
                <FileText size={14} />
                {summary.totalFiles} dokumen telah diunggah
              </div>

              <button
                type="button"
                onClick={() => navigate("/evaluasi")}
                className="inline-flex items-center gap-1.5 text-[10px] font-bold text-[#3159b5] transition hover:text-blue-800"
              >
                Lihat detail evaluasi
                <ArrowRight size={13} />
              </button>
            </div>
          </div>

          {/* QUICK INFO */}
          <div className="relative overflow-hidden rounded-2xl bg-[#172f70] p-6 text-white shadow-lg shadow-blue-950/10">
            <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full border border-white/10" />
            <div className="absolute -right-5 -top-5 h-28 w-28 rounded-full border border-white/10" />

            <div className="relative">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
                <ShieldCheck size={23} />
              </div>

              <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.15em] text-blue-200">
                Digital Government
              </p>

              <h3 className="mt-2 text-[20px] font-extrabold leading-snug">
                Satu Portal untuk Pengelolaan Evidence
              </h3>

              <p className="mt-3 text-[11px] leading-6 text-blue-100/75">
                Kelola dokumen pendukung, pantau kelengkapan indikator,
                dan akses proses evaluasi Pemerintah Digital secara
                terpusat.
              </p>

              <div className="mt-6 flex items-center justify-between border-t border-white/15 pt-4">
                <div>
                  <p className="text-[10px] text-blue-200">
                    Total dokumen
                  </p>
                  <p className="mt-1 text-xl font-extrabold">
                    {summary.totalFiles}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => navigate("/evaluasi/data-evidence")}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#193b91] transition hover:scale-105"
                  aria-label="Buka Data Evidence"
                >
                  <ArrowUpRight size={20} />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* PORTAL MENU */}
        <section>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#3159b5]" />
                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#3159b5]">
                  Workspace
                </p>
              </div>

              <h3 className="text-[19px] font-extrabold tracking-tight text-slate-900">
                Menu Portal Evidence
              </h3>

              <p className="mt-1 text-[11px] text-slate-500">
                Pilih layanan yang ingin kamu akses.
              </p>
            </div>

            <span className="text-[10px] font-medium text-slate-400">
              2 Layanan tersedia
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isBlue = item.color === "blue";

              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className={`group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl md:p-7 ${colorStyles[item.color].accent}`}
                >
                  <div className={`absolute -right-12 -top-12 h-40 w-40 rounded-full ${isBlue ? "bg-blue-50/80" : "bg-violet-50/80"} transition duration-500 group-hover:scale-125`} />

                  <div className="relative">
                    <div className="flex items-start justify-between">
                      <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${colorStyles[item.color].icon}`}>
                        <Icon size={25} strokeWidth={1.8} />
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold tracking-wider text-slate-300">
                          {item.number}
                        </span>

                        <div className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-400 transition group-hover:border-transparent group-hover:bg-[#244ca8] group-hover:text-white">
                          <ArrowUpRight size={17} />
                        </div>
                      </div>
                    </div>

                    <p className={`mt-6 text-[9px] font-extrabold uppercase tracking-[0.15em] ${colorStyles[item.color].text}`}>
                      {item.subtitle}
                    </p>

                    <h4 className="mt-1 text-[21px] font-extrabold tracking-tight text-slate-900">
                      {item.title}
                    </h4>

                    <p className="mt-3 max-w-lg text-[11px] leading-6 text-slate-500">
                      {item.description}
                    </p>

                    <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                      <span className={`inline-flex items-center gap-2 text-[11px] font-bold ${colorStyles[item.color].text}`}>
                        {item.label}
                        <ArrowRight size={15} className="transition group-hover:translate-x-1" />
                      </span>

                      <span className="text-[9px] font-medium text-slate-300">
                        Portal PEMDI
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* FOOTER INFORMATION */}
        <section className="flex flex-col gap-3 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50/80 to-white p-4 sm:flex-row sm:items-center">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-[#3159b5]">
            <Clock3 size={19} />
          </div>

          <div>
            <p className="text-[11px] font-bold text-slate-700">
              Informasi Penyimpanan Data
            </p>
            <p className="mt-1 text-[10px] leading-5 text-slate-500">
              Data pada dashboard ini mengikuti dokumen yang tersimpan
              pada sesi aplikasi. Penyimpanan permanen akan terhubung
              dengan backend pada tahap pengembangan berikutnya.
            </p>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="flex flex-col items-center justify-between gap-2 border-t border-slate-200/80 py-5 text-center sm:flex-row sm:text-left">
          <p className="text-[10px] text-slate-400">
            © {new Date().getFullYear()} Pemerintah Kota Dumai
          </p>

          <p className="text-[10px] text-slate-400">
            Portal Pemerintah Digital · Evidence Management System
          </p>
        </footer>
      </main>
    </div>
  );
}
