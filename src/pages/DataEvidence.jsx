
import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  LayoutDashboard,
  ClipboardList,
  FileText,
  ShieldCheck,
  Settings,
  Users,
  LogOut,
  Bell,
  Menu,
  X,
  Search,
  Image as ImageIcon,
  Download,
  Eye,
  Trash2,
  FolderOpen,
  Filter,
  File,
  Upload,
  AlertCircle,
  HardDrive,
  Clock3,
  ArrowLeft,
} from "lucide-react";

import AppSwitcher from "../components/AppSwitcher";
import { aspects, indicators } from "../data/evaluationData";
import { indicatorModules } from "../data/indicatorModules";

function formatFileSize(bytes = 0) {
  if (!bytes || bytes <= 0) return "0 KB";

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(date) {
  if (!date) return "-";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getFileIcon(type) {
  if (type?.startsWith("image/")) return ImageIcon;
  if (type === "application/pdf") return FileText;
  return File;
}

export default function DataEvidence({
  evidenceData = {},
  setEvidenceData,
}) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedAspect, setSelectedAspect] = useState("all");
  const [selectedIndicatorId, setSelectedIndicatorId] = useState(
    () => searchParams.get("indicator") || ""
  );
  const [selectedRequirementId, setSelectedRequirementId] = useState("");
  const [previewFile, setPreviewFile] = useState(null);
  const [uploadError, setUploadError] = useState("");

  const MAX_FILE_SIZE = 10 * 1024 * 1024;

  const ACCEPTED_TYPES = [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  const selectedIndicator = indicators.find(
    (item) => String(item.id) === String(selectedIndicatorId)
  );

  const selectedModule = selectedIndicator
    ? indicatorModules[selectedIndicator.id]
    : null;

  const availableRequirements = (selectedModule?.criteria || []).flatMap(
    (level) =>
      (level.requirements || []).map((requirement) => ({
        ...requirement,
        levelName: level.name,
        level: level.level,
      }))
  );

  // Mengambil seluruh dokumen dari semua indikator.
  const allFiles = useMemo(() => {
    return indicators.flatMap((indicator) => {
      const aspect = aspects.find(
        (item) => Number(item.id) === Number(indicator.aspectId)
      );

      const indicatorEvidence = evidenceData?.[indicator.id];

      if (!indicatorEvidence) return [];

      const files = Array.isArray(indicatorEvidence)
        ? indicatorEvidence.map((file) => ({
            ...file,
            requirementId: null,
            requirementName: "Unggahan sebelumnya",
          }))
        : Object.entries(indicatorEvidence).flatMap(
            ([requirementId, requirementFiles]) => {
              if (!Array.isArray(requirementFiles)) return [];

              const moduleData = indicatorModules[indicator.id];

              const requirement = moduleData?.criteria
                ?.flatMap((level) => level.requirements || [])
                .find((item) => item.id === requirementId);

              return requirementFiles.map((file) => ({
                ...file,
                requirementId:
                  requirementId === "_legacy" ? null : requirementId,
                requirementName:
                  requirementId === "_legacy"
                    ? "Unggahan sebelumnya"
                    : requirement?.name || "Data dukung",
              }));
            }
          );

      return files.map((file) => ({
        ...file,
        name: file.name || "Dokumen tanpa nama",
        type: file.type || "application/octet-stream",
        size: file.size || 0,
        indicatorId: indicator.id,
        indicatorName:
          indicatorModules[indicator.id]?.title || indicator.name,
        aspectId: indicator.aspectId,
        aspectName: aspect?.name || "-",
        architecture: aspect?.architecture || "-",
      }));
    });
  }, [evidenceData]);

  const filteredFiles = useMemo(() => {
    return allFiles.filter((file) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        file.name.toLowerCase().includes(keyword) ||
        file.indicatorName.toLowerCase().includes(keyword) ||
        file.aspectName.toLowerCase().includes(keyword);

      const matchesAspect =
        selectedAspect === "all" ||
        String(file.aspectId) === selectedAspect;

      return matchesSearch && matchesAspect;
    });
  }, [allFiles, search, selectedAspect]);

  // Ringkasan dokumen.
  const totalFiles = allFiles.length;

  const totalIndicators = new Set(
    allFiles.map((file) => file.indicatorId)
  ).size;

  const totalSize = allFiles.reduce(
    (total, file) => total + Number(file.size || 0),
    0
  );

  const totalEvidenceTarget = indicators.reduce(
    (total, indicator) =>
      total + Number(indicator.totalEvidence || 0),
    0
  );

  const evidenceCompletion =
    totalEvidenceTarget > 0
      ? Math.min((totalFiles / totalEvidenceTarget) * 100, 100)
      : 0;

  const emptyIndicators = indicators.length - totalIndicators;

  // Upload dokumen.
  function handleUpload(event) {
    const files = Array.from(event.target.files || []);

    if (!files.length) return;

    setUploadError("");

    if (!selectedIndicator) {
      setUploadError("Pilih indikator terlebih dahulu.");
      event.target.value = "";
      return;
    }

    if (selectedIndicator.type === "External") {
      setUploadError(
        "Indikator eksternal tidak memerlukan upload evidence internal."
      );
      event.target.value = "";
      return;
    }

    if (!selectedRequirementId) {
      setUploadError(
        "Pilih kebutuhan data dukung terlebih dahulu."
      );
      event.target.value = "";
      return;
    }

    const validFiles = [];
    const errors = [];

    files.forEach((file) => {
      if (!ACCEPTED_TYPES.includes(file.type)) {
        errors.push(
          `${file.name}: format tidak didukung. Gunakan PDF, JPG, PNG, atau WEBP.`
        );
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        errors.push(
          `${file.name}: ukuran file melebihi batas 10 MB.`
        );
        return;
      }

      validFiles.push({
        id: `${Date.now()}-${Math.random()
          .toString(36)
          .slice(2)}`,
        name: file.name,
        size: file.size,
        type: file.type,
        file,
        url: URL.createObjectURL(file),
        uploadedAt: new Date().toISOString(),
      });
    });

    if (validFiles.length) {
      setEvidenceData((current) => {
        const previousIndicator =
          current?.[selectedIndicator.id];

        const normalizedIndicator = Array.isArray(previousIndicator)
          ? { _legacy: previousIndicator }
          : previousIndicator || {};

        return {
          ...current,
          [selectedIndicator.id]: {
            ...normalizedIndicator,
            [selectedRequirementId]: [
              ...(normalizedIndicator[selectedRequirementId] || []),
              ...validFiles,
            ],
          },
        };
      });
    }

    if (errors.length) {
      setUploadError(errors.join(" "));
    }

    event.target.value = "";
  }

  // Menghapus dokumen.
  function handleDelete(file) {
    const confirmed = window.confirm(
      `Apakah kamu yakin ingin menghapus file "${file.name}"?`
    );

    if (!confirmed) return;

    if (previewFile?.id === file.id) {
      setPreviewFile(null);
    }

    setEvidenceData((current) => {
      const indicatorEvidence = current?.[file.indicatorId];

      if (Array.isArray(indicatorEvidence)) {
        return {
          ...current,
          [file.indicatorId]: indicatorEvidence.filter(
            (item) => item.id !== file.id
          ),
        };
      }

      const requirementId = file.requirementId || "_legacy";

      const requirementFiles =
        indicatorEvidence?.[requirementId] || [];

      return {
        ...current,
        [file.indicatorId]: {
          ...indicatorEvidence,
          [requirementId]: requirementFiles.filter(
            (item) => item.id !== file.id
          ),
        },
      };
    });

    if (file.url) {
      URL.revokeObjectURL(file.url);
    }
  }

  // Download dokumen.
  function handleDownload(file) {
    if (!file.url) {
      alert("File tidak tersedia untuk diunduh.");
      return;
    }

    const link = document.createElement("a");
    link.href = file.url;
    link.download = file.name || "dokumen";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-slate-800">
      {/* SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-slate-200 bg-white transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex h-[76px] items-center justify-between border-b border-slate-100 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#193b91] text-white">
              <ShieldCheck size={21} />
            </div>

            <div>
              <h2 className="text-[15px] font-bold text-slate-900">
                PEMDI DUMAI
              </h2>
              <p className="mt-0.5 text-[10px] text-slate-400">
                Evidence Management
              </p>
            </div>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-7">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.13em] text-slate-400">
            Menu Utama
          </p>

          <nav className="space-y-1">
            <button
              onClick={() => navigate("/evaluasi")}
              className="flex w-full items-center gap-3 rounded-lg px-3.5 py-3 text-left text-[13px] text-slate-600 transition hover:bg-slate-50"
            >
              <LayoutDashboard size={18} />
              Dashboard Evaluasi
            </button>

            <button
              onClick={() => navigate("/evaluasi#indicator-table")}
              className="flex w-full items-center gap-3 rounded-lg px-3.5 py-3 text-left text-[13px] text-slate-600 transition hover:bg-slate-50"
            >
              <ClipboardList size={18} />
              Data Indikator
            </button>

            <button
              onClick={() => navigate("/evaluasi/data-evidence")}
              className="flex w-full items-center gap-3 rounded-lg bg-[#eef3ff] px-3.5 py-3 text-left text-[13px] font-semibold text-[#193b91]"
            >
              <FileText size={18} />
              Data Evidence
            </button>
          </nav>

          <p className="mb-3 mt-9 px-3 text-[10px] font-bold uppercase tracking-[0.13em] text-slate-400">
            Pengaturan
          </p>

          <nav className="space-y-1">
            <button className="flex w-full items-center gap-3 rounded-lg px-3.5 py-3 text-[13px] text-slate-600 hover:bg-slate-50">
              <Users size={18} />
              Pengguna
            </button>

            <button className="flex w-full items-center gap-3 rounded-lg px-3.5 py-3 text-[13px] text-slate-600 hover:bg-slate-50">
              <Settings size={18} />
              Pengaturan Sistem
            </button>
          </nav>
        </div>

        <div className="border-t border-slate-100 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#193b91] text-xs font-semibold text-white">
              A
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-slate-800">
                Administrator
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Pengelola PEMDI
              </p>
            </div>

            <button
              onClick={() => {
                localStorage.removeItem("pemdi_authenticated");
                localStorage.removeItem("spbe_authenticated");
                window.location.href = "/";
              }}
              title="Keluar"
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-200 hover:text-red-600"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <button
          aria-label="Tutup menu"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/30 lg:hidden"
        />
      )}

      {/* MAIN */}
      <main className="min-h-screen lg:ml-[260px]">
        {/* HEADER */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-5 backdrop-blur-md md:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={20} />
            </button>

            <div>
              <h1 className="text-[15px] font-bold text-slate-900">
                Dashboard Data Evidence
              </h1>
              <p className="mt-0.5 hidden text-[11px] text-slate-400 sm:block">
                Manajemen dokumen pendukung evaluasi
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <AppSwitcher />

            <button
              aria-label="Notifikasi"
              className="relative rounded-lg p-2.5 text-slate-500 hover:bg-slate-100"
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

        <div className="mx-auto max-w-[1600px] space-y-7 px-5 py-7 md:px-8 md:py-9">
          {/* KEMBALI KE DASHBOARD PORTAL EVIDENCE */}
          <Link
            to="/evidence"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
          >
            <ArrowLeft size={17} />
            Kembali ke Dashboard Evidence
          </Link>

          {/* INTRO */}
          <section className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#244ca8]" />
                <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#244ca8]">
                  PEMDI KOTA DUMAI
                </p>
              </div>

              <h2 className="text-[25px] font-bold tracking-tight text-slate-900 md:text-[30px]">
                Data Evidence
              </h2>

              <p className="mt-2 max-w-2xl text-[13px] text-slate-500">
                Pusat pengelolaan dokumen pendukung untuk setiap indikator evaluasi Pemerintah Digital.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-700">
              <Clock3 size={14} />
              Data pratinjau
            </div>
          </section>

          {/* SUMMARY CARDS */}
          <section>
            <div className="mb-4">
              <h3 className="text-[15px] font-bold text-slate-900">
                Ringkasan Data Evidence
              </h3>
              <p className="mt-1 text-[11px] text-slate-400">
                Informasi dokumen yang telah dikelola pada portal.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <FileText size={20} />
                </div>
                <p className="text-[12px] text-slate-500">
                  Total Dokumen
                </p>
                <h3 className="mt-2 text-[28px] font-bold text-slate-900">
                  {totalFiles}
                </h3>
                <p className="mt-1 text-[10px] text-slate-400">
                  File evidence yang diunggah
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <FolderOpen size={20} />
                </div>
                <p className="text-[12px] text-slate-500">
                  Indikator Terisi
                </p>
                <h3 className="mt-2 text-[28px] font-bold text-slate-900">
                  {totalIndicators}
                  <span className="ml-1 text-[14px] font-medium text-slate-400">
                    / {indicators.length}
                  </span>
                </h3>
                <p className="mt-1 text-[10px] text-slate-400">
                  Indikator yang memiliki dokumen
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <HardDrive size={20} />
                </div>
                <p className="text-[12px] text-slate-500">
                  Total Ukuran File
                </p>
                <h3 className="mt-2 text-[28px] font-bold text-slate-900">
                  {formatFileSize(totalSize)}
                </h3>
                <p className="mt-1 text-[10px] text-slate-400">
                  Akumulasi ukuran dokumen
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <Clock3 size={20} />
                </div>
                <p className="text-[12px] text-slate-500">
                  Indikator Belum Terisi
                </p>
                <h3 className="mt-2 text-[28px] font-bold text-slate-900">
                  {Math.max(emptyIndicators, 0)}
                </h3>
                <p className="mt-1 text-[10px] text-slate-400">
                  Belum memiliki dokumen evidence
                </p>
              </div>
            </div>
          </section>

          {/* EVIDENCE COMPLETION */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-[13px] font-bold text-slate-800">
                  Progres Kelengkapan Evidence
                </h3>
                <p className="mt-1 text-[11px] text-slate-400">
                  Perbandingan dokumen yang telah diunggah dengan target evidence.
                </p>
              </div>

              <span className="text-[20px] font-bold text-[#244ca8]">
                {evidenceCompletion.toFixed(1)}%
              </span>
            </div>

            <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-[#3159b5] transition-all"
                style={{ width: `${evidenceCompletion}%` }}
              />
            </div>

            <div className="mt-3 flex justify-between text-[10px] text-slate-400">
              <span>{totalFiles} dokumen terunggah</span>
              <span>Target {totalEvidenceTarget} evidence</span>
            </div>
          </section>

          {/* UPLOAD FORM */}
          <section
            id="upload-evidence"
            className="rounded-xl border border-slate-200 bg-white p-5 md:p-6"
          >
            <div className="mb-5 flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Upload size={20} />
              </div>

              <div>
                <h3 className="text-[15px] font-bold text-slate-900">
                  Upload Data Evidence
                </h3>
                <p className="mt-1 text-[12px] leading-5 text-slate-500">
                  Pilih indikator dan kebutuhan data dukung sebelum mengunggah dokumen.
                  Format PDF, JPG, PNG, atau WEBP dengan ukuran maksimal 10 MB per file.
                </p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-[12px] font-semibold text-slate-700">
                  Indikator
                </span>

                <select
                  value={selectedIndicatorId}
                  onChange={(event) => {
                    setSelectedIndicatorId(event.target.value);
                    setSelectedRequirementId("");
                    setUploadError("");
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-[12px] text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">Pilih indikator</option>
                  {indicators.map((indicator) => (
                    <option
                      key={indicator.id}
                      value={String(indicator.id)}
                    >
                      Indikator {indicator.id} - {indicator.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-2 block text-[12px] font-semibold text-slate-700">
                  Kebutuhan Data Dukung
                </span>

                <select
                  value={selectedRequirementId}
                  onChange={(event) =>
                    setSelectedRequirementId(event.target.value)
                  }
                  disabled={
                    !selectedIndicator ||
                    selectedIndicator.type === "External" ||
                    availableRequirements.length === 0
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-[12px] text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
                >
                  <option value="">
                    Pilih kebutuhan data dukung
                  </option>

                  {availableRequirements.map((requirement) => (
                    <option
                      key={requirement.id}
                      value={requirement.id}
                    >
                      Level {requirement.level} · {requirement.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {selectedIndicator?.type === "External" && (
              <p className="mt-3 rounded-lg bg-blue-50 px-3 py-2 text-[12px] text-blue-700">
                Indikator eksternal tidak memiliki kewajiban upload data dukung internal pada portal ini.
              </p>
            )}

            {selectedIndicator &&
              selectedIndicator.type !== "External" &&
              availableRequirements.length === 0 && (
                <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-[12px] text-amber-700">
                  Daftar kebutuhan data dukung indikator ini belum tersedia pada master data.
                </p>
              )}

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <label
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-[12px] font-semibold text-white transition ${
                  selectedIndicator &&
                  selectedIndicator.type !== "External" &&
                  selectedRequirementId
                    ? "cursor-pointer bg-[#193b91] hover:bg-blue-800"
                    : "cursor-not-allowed bg-slate-300"
                }`}
              >
                <Upload size={16} />
                Pilih File

                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.webp"
                  multiple
                  disabled={
                    !selectedIndicator ||
                    selectedIndicator.type === "External" ||
                    !selectedRequirementId
                  }
                  onChange={handleUpload}
                  className="hidden"
                />
              </label>

              <span className="text-[11px] text-slate-400">
                Bisa memilih lebih dari satu file
              </span>
            </div>

            {uploadError && (
              <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-[12px] text-red-700">
                <AlertCircle size={17} className="mt-0.5 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}
          </section>

          {/* DOCUMENT LIST */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 p-5 md:px-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-[15px] font-bold text-slate-900">
                    Daftar Dokumen Evidence
                  </h3>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Kelola seluruh dokumen yang telah diunggah.
                  </p>
                </div>

                <span className="rounded-md bg-blue-50 px-3 py-1.5 text-[11px] font-semibold text-blue-700">
                  {filteredFiles.length} Dokumen
                </span>
              </div>

              <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="relative w-full lg:max-w-sm">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Cari dokumen atau indikator..."
                    className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-[12px] outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div className="relative">
                  <Filter
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <select
                    value={selectedAspect}
                    onChange={(event) =>
                      setSelectedAspect(event.target.value)
                    }
                    className="w-full appearance-none rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-8 text-[12px] text-slate-700 outline-none focus:border-blue-400 sm:w-64"
                  >
                    <option value="all">Semua Aspek</option>
                    {aspects.map((aspect) => (
                      <option
                        key={aspect.id}
                        value={String(aspect.id)}
                      >
                        {aspect.code} - {aspect.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {filteredFiles.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left">
                  <thead className="bg-[#fafbfd] text-[10px] uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-5 py-4 font-semibold">
                        Dokumen
                      </th>
                      <th className="px-5 py-4 font-semibold">
                        Indikator
                      </th>
                      <th className="px-5 py-4 font-semibold">
                        Aspek
                      </th>
                      <th className="px-5 py-4 font-semibold">
                        Ukuran
                      </th>
                      <th className="px-5 py-4 font-semibold">
                        Tanggal Upload
                      </th>
                      <th className="px-5 py-4 text-center font-semibold">
                        Aksi
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredFiles.map((file) => {
                      const Icon = getFileIcon(file.type);

                      return (
                        <tr
                          key={`${file.indicatorId}-${file.id}`}
                          className="transition hover:bg-slate-50/80"
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                                <Icon size={19} />
                              </div>

                              <div className="min-w-0">
                                <p className="max-w-56 truncate text-[12px] font-semibold text-slate-800">
                                  {file.name}
                                </p>
                                <p className="mt-1 text-[10px] uppercase text-slate-400">
                                  {file.type.split("/")[1] || "FILE"}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <p className="max-w-64 text-[12px] leading-5 text-slate-700">
                              {file.indicatorName}
                            </p>
                            <p className="mt-1 text-[10px] text-slate-400">
                              {file.requirementName}
                            </p>
                          </td>

                          <td className="px-5 py-4">
                            <p className="text-[12px] font-medium text-slate-700">
                              {file.aspectName}
                            </p>
                            <p className="mt-1 text-[10px] text-slate-400">
                              {file.architecture}
                            </p>
                          </td>

                          <td className="px-5 py-4 text-[12px] text-slate-600">
                            {formatFileSize(file.size)}
                          </td>

                          <td className="px-5 py-4 text-[12px] text-slate-500">
                            {formatDate(file.uploadedAt)}
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                onClick={() => setPreviewFile(file)}
                                disabled={!file.url}
                                title="Lihat dokumen"
                                className="rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-blue-600 disabled:opacity-40"
                              >
                                <Eye size={16} />
                              </button>

                              <button
                                onClick={() => handleDownload(file)}
                                disabled={!file.url}
                                title="Download dokumen"
                                className="rounded-lg p-2 text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-600 disabled:opacity-40"
                              >
                                <Download size={16} />
                              </button>

                              <button
                                onClick={() => handleDelete(file)}
                                title="Hapus dokumen"
                                className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <FolderOpen size={30} />
                </div>

                <h3 className="text-[14px] font-semibold text-slate-800">
                  {search || selectedAspect !== "all"
                    ? "Dokumen tidak ditemukan"
                    : "Belum ada dokumen evidence"}
                </h3>

                <p className="mt-2 max-w-sm text-[12px] leading-5 text-slate-500">
                  {search || selectedAspect !== "all"
                    ? "Coba gunakan kata kunci atau filter aspek yang berbeda."
                    : "Unggah dokumen melalui formulir Upload Data Evidence untuk menambahkan dokumen."}
                </p>

                {!search && selectedAspect === "all" && (
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                    <button
                      onClick={() =>
                        document
                          .getElementById("upload-evidence")
                          ?.scrollIntoView({ behavior: "smooth" })
                      }
                      className="rounded-lg bg-[#193b91] px-4 py-2.5 text-[12px] font-semibold text-white transition hover:bg-blue-800"
                    >
                      Upload Evidence
                    </button>

                    <Link
                      to="/evaluasi"
                      className="rounded-lg border border-slate-200 px-4 py-2.5 text-[12px] font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                      Buka Halaman Evaluasi
                    </Link>
                  </div>
                )}
              </div>
            )}
          </section>

          <footer className="pb-4 text-center text-[10px] text-slate-400">
            © {new Date().getFullYear()} Portal PEMDI Kota Dumai
            <span className="mx-1.5 text-slate-300">·</span>
            Manajemen Data Evidence
          </footer>
        </div>
      </main>

      {/* PREVIEW MODAL */}
      {previewFile && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div className="min-w-0">
                <h3 className="truncate text-[13px] font-semibold text-slate-900">
                  {previewFile.name}
                </h3>
                <p className="mt-1 text-[11px] text-slate-500">
                  {formatFileSize(previewFile.size)}
                </p>
              </div>

              <button
                onClick={() => setPreviewFile(null)}
                className="ml-4 rounded-lg p-2 text-slate-500 transition hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="min-h-[300px] flex-1 overflow-auto bg-slate-100 p-3">
              {previewFile.type === "application/pdf" ? (
                <iframe
                  src={previewFile.url}
                  title={previewFile.name}
                  className="h-[70vh] w-full rounded-lg bg-white"
                />
              ) : previewFile.type.startsWith("image/") ? (
                <div className="flex min-h-[60vh] items-center justify-center">
                  <img
                    src={previewFile.url}
                    alt={previewFile.name}
                    className="max-h-[70vh] max-w-full rounded-lg object-contain"
                  />
                </div>
              ) : (
                <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
                  <FileText size={45} className="text-slate-400" />
                  <p className="mt-3 text-[12px] text-slate-600">
                    Format file ini belum mendukung pratinjau.
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-100 px-5 py-4">
              <button
                onClick={() => setPreviewFile(null)}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-[12px] font-medium text-slate-600 hover:bg-slate-50"
              >
                Tutup
              </button>

              <button
                onClick={() => handleDownload(previewFile)}
                disabled={!previewFile.url}
                className="inline-flex items-center gap-2 rounded-lg bg-[#193b91] px-4 py-2.5 text-[12px] font-semibold text-white transition hover:bg-blue-800 disabled:opacity-50"
              >
                <Download size={15} />
                Download
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
