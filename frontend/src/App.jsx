import { useState, useRef, useCallback, useMemo } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";

const MAX_FILE_SIZE = 50 * 1024 * 1024;
const ACCEPTED_TYPES = [".pdf", ".docx"];
const EVENT_TYPES = [
  "Quiz",
  "Project",
  "Exam",
  "Homework",
  "Lab",
  "Reading",
  "Other",
];

function generateICS(events) {
  const formatDate = (d) => {
    if (!d) return "";
    return d.split("T")[0].replace(/-/g, "");
  };

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//SyllabusSync//Syllabus Parser//EN",
    "CALSCALE:GREGORIAN",
  ];

  events.forEach((e) => {
    lines.push("BEGIN:VEVENT");
    lines.push(`UID:${e.id}@syllabussync`);
    lines.push(`DTSTART;VALUE=DATE:${formatDate(e.date)}`);
    lines.push(`SUMMARY:${e.title}`);
    lines.push(`CATEGORIES:${e.type || "Other"}`);
    lines.push("END:VEVENT");
  });

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

function downloadICS(events) {
  const blob = new Blob([generateICS(events)], { type: "text/calendar" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "syllabussync-calendar.ics";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function formatBytes(bytes) {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

function getFileExtension(name) {
  const idx = name.lastIndexOf(".");
  return idx === -1 ? "" : name.slice(idx).toLowerCase();
}

function validateFile(file) {
  const ext = getFileExtension(file.name);
  if (!ACCEPTED_TYPES.includes(ext)) {
    return "Unsupported file type. Please upload a .pdf or .docx file.";
  }
  if (file.size > MAX_FILE_SIZE) {
    return "File is too large. Maximum size is 50 MB.";
  }
  if (file.size === 0) {
    return "File appears to be empty. Please choose a valid file.";
  }
  return null;
}

function Sidebar({ active, onNavigate }) {
  const navItems = [
    {
      id: "upload",
      label: "Upload",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
      ),
    },
    {
      id: "calendar",
      label: "Calendar View",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
        >
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      ),
    },
  ];

  return (
    <aside className="flex h-full w-full flex-col bg-slate-900 text-slate-100">
      <div className="flex items-center gap-3 px-6 py-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 shadow-lg shadow-brand-600/30">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5 text-white"
          >
            <path d="M12 2v4" />
            <path d="M12 18v4" />
            <path d="m4.93 4.93 2.83 2.83" />
            <path d="m16.24 16.24 2.83 2.83" />
            <path d="M2 12h4" />
            <path d="M18 12h4" />
            <path d="m4.93 19.07 2.83-2.83" />
            <path d="m16.24 7.76 2.83-2.83" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        </div>
        <div className="flex flex-col">
          <span className="text-lg font-bold tracking-tight">SyllabusSync</span>
          <span className="text-xs font-medium text-slate-400">
            Syllabus-to-Calendar
          </span>
        </div>
      </div>
      <nav className="mt-2 flex-1 px-3">
        <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Menu
        </p>
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = active === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-brand-600 text-white shadow-sm"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <span
                    className={`${
                      isActive
                        ? "text-white"
                        : "text-slate-400 group-hover:text-white"
                    }`}
                  >
                    {item.icon}
                  </span>
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="border-t border-slate-800 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-700 text-xs font-semibold text-slate-200">
            G
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium text-slate-200">Guest</span>
            <span className="text-xs text-slate-500">No login required</span>
          </div>
        </div>
      </div>
    </aside>
  );
}

function Dropzone({ file, onFileSelected, onClear, onParse, parsing }) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setIsDragging(false);
      const dropped = e.dataTransfer.files?.[0];
      if (dropped) onFileSelected(dropped);
    },
    [onFileSelected]
  );

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleChange = (e) => {
    const selected = e.target.files?.[0];
    if (selected) onFileSelected(selected);
    e.target.value = "";
  };

  if (file) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-6 w-6"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="truncate text-base font-semibold text-slate-900">
                {file.name}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {formatBytes(file.size)} ·{" "}
                {getFileExtension(file.name).slice(1).toUpperCase()}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Remove
            </button>
            <button
              type="button"
              onClick={onParse}
              disabled={parsing}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {parsing ? (
                <>
                  <svg
                    className="h-4 w-4 animate-spin"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  Parsing…
                </>
              ) : (
                <>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                  >
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                  Parse Syllabus
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={() => inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-16 text-center transition-all ${
        isDragging
          ? "border-brand-500 bg-brand-50"
          : "border-slate-300 bg-slate-50/50 hover:border-brand-400 hover:bg-brand-50/40"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        onChange={handleChange}
        className="hidden"
      />
      <div
        className={`flex h-16 w-16 items-center justify-center rounded-2xl transition-colors ${
          isDragging
            ? "bg-brand-100 text-brand-600"
            : "bg-white text-brand-500 shadow-sm group-hover:text-brand-600"
        }`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-8 w-8"
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
      </div>
      <p className="mt-5 text-base font-semibold text-slate-800">
        {isDragging ? "Drop your syllabus here" : "Drag & drop your syllabus"}
      </p>
      <p className="mt-1 text-sm text-slate-500">
        or <span className="font-semibold text-brand-600">browse files</span> from your computer
      </p>
      <p className="mt-4 text-xs font-medium text-slate-400">
        Supports PDF and DOCX · Max 50 MB
      </p>
    </div>
  );
}

function ParsingLoader() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-20 text-center shadow-sm">
      <div className="relative flex h-16 w-16 items-center justify-center">
        <svg
          className="h-16 w-16 animate-spin text-brand-500"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-20"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="3"
          />
          <path
            className="opacity-90"
            fill="currentColor"
            d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
      </div>
      <p className="mt-6 text-lg font-semibold text-slate-800">Extracting dates…</p>
      <p className="mt-1 text-sm text-slate-500">
        Our parser is reading your syllabus and identifying important events.
      </p>
    </div>
  );
}

function TypeBadge({ type }) {
  const colorMap = {
    Quiz: "bg-purple-50 text-purple-700 border-purple-200",
    Project: "bg-blue-50 text-blue-700 border-blue-200",
    Exam: "bg-red-50 text-red-700 border-red-200",
    Homework: "bg-amber-50 text-amber-700 border-amber-200",
    Lab: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Reading: "bg-indigo-50 text-indigo-700 border-indigo-200",
    Other: "bg-slate-50 text-slate-700 border-slate-200",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        colorMap[type] || colorMap.Other
      }`}
    >
      {type || "Other"}
    </span>
  );
}

function Sandbox({ events, onEventChange, onEventDelete, onConfirm }) {
  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="mt-0.5 h-5 w-5 shrink-0 text-brand-600"
        >
          <path d="M9 11l3 3L22 4" />
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
        </svg>
        <div>
          <p className="text-sm font-semibold text-brand-800">Review extracted events</p>
          <p className="mt-0.5 text-sm text-brand-600">
            We found {events.length} event{events.length !== 1 ? "s" : ""} in your
            syllabus. Edit any field to fix mistakes, or delete events that aren't
            relevant.
          </p>
        </div>
      </div>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Title
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Date
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Type
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-12 text-center">
                    <p className="text-sm font-medium text-slate-500">
                      No events remaining. You can go back and re-parse, or confirm an
                      empty calendar.
                    </p>
                  </td>
                </tr>
              ) : (
                events.map((event) => {
                  const currentType = EVENT_TYPES.includes(event.type)
                    ? event.type
                    : "Other";
                  return (
                    <tr
                      key={event.id}
                      className="transition-colors hover:bg-slate-50/60"
                    >
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={event.title || ""}
                          onChange={(e) =>
                            onEventChange(event.id, "title", e.target.value)
                          }
                          className="w-full rounded-lg border border-transparent bg-transparent px-2 py-1.5 text-sm font-medium text-slate-800 transition-colors hover:border-slate-200 focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-100"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="date"
                          value={event.date || ""}
                          onChange={(e) =>
                            onEventChange(event.id, "date", e.target.value)
                          }
                          className="w-full rounded-lg border border-transparent bg-transparent px-2 py-1.5 text-sm text-slate-600 transition-colors hover:border-slate-200 focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-100"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <select
                            value={currentType}
                            onChange={(e) =>
                              onEventChange(event.id, "type", e.target.value)
                            }
                            className="rounded-lg border border-transparent bg-transparent px-2 py-1.5 text-sm text-slate-600 transition-colors hover:border-slate-200 focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-100"
                          >
                            {EVENT_TYPES.map((t) => (
                              <option key={t} value={t}>
                                {t}
                              </option>
                            ))}
                          </select>
                          <span className="hidden sm:inline-flex">
                            <TypeBadge type={currentType} />
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onEventDelete(event.id)}
                          title="Delete event"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-4 w-4"
                          >
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                            <line x1="10" y1="11" x2="10" y2="17" />
                            <line x1="14" y1="11" x2="14" y2="17" />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-end">
        <p className="text-sm text-slate-500">
          {events.length} event{events.length !== 1 ? "s" : ""} ready to add
        </p>
        <button
          type="button"
          onClick={onConfirm}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 sm:w-auto"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
            <path d="m9 16 2 2 4-4" />
          </svg>
          Confirm & Add to Calendar
        </button>
      </div>
    </div>
  );
}

const EVENT_TYPE_COLORS = {
  Quiz: "#7c3aed",
  Project: "#2563eb",
  Exam: "#dc2626",
  Homework: "#d97706",
  Lab: "#059669",
  Reading: "#4f46e5",
  Other: "#475569",
};

function CalendarView({ events, onExport }) {
  const calendarEvents = useMemo(
    () =>
      events.map((e) => ({
        id: String(e.id),
        title: e.title,
        start: e.date,
        backgroundColor: EVENT_TYPE_COLORS[e.type] || EVENT_TYPE_COLORS.Other,
        borderColor: EVENT_TYPE_COLORS[e.type] || EVENT_TYPE_COLORS.Other,
        textColor: "#ffffff",
        extendedProps: { type: e.type },
      })),
    [events]
  );

  if (events.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 px-6 py-20 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-7 w-7"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
        </div>
        <p className="mt-4 text-base font-semibold text-slate-700">No calendar yet</p>
        <p className="mt-1 max-w-sm text-sm text-slate-500">
          Upload a syllabus and parse it to see your schedule appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onExport}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          Download .ics File
        </button>
      </div>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <FullCalendar
          plugins={[dayGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "",
          }}
          events={calendarEvents}
          height="auto"
          firstDay={0}
          dayMaxEvents={3}
          eventDisplay="block"
          eventTimeFormat={{
            hour: "numeric",
            minute: "2-digit",
            meridiem: "short",
          }}
        />
      </div>
    </div>
  );
}

const VIEW_META = {
  upload: {
    title: "Upload Syllabus",
    subtitle: "Drop a syllabus file and we'll turn it into calendar events.",
  },
  sandbox: {
    title: "Verification Sandbox",
    subtitle:
      "Review and edit extracted events before adding them to your calendar.",
  },
  calendar: {
    title: "Calendar View",
    subtitle: "Your parsed schedule at a glance.",
  },
};

export default function App() {
  const [activeView, setActiveView] = useState("upload");
  const [file, setFile] = useState(null);
  const [error, setError] = useState(null);
  const [parsing, setParsing] = useState(false);
  const [events, setEvents] = useState([]);
  const [calendarConfirmed, setCalendarConfirmed] = useState(false);

  const handleFileSelected = (selected) => {
    const validationError = validateFile(selected);
    if (validationError) {
      setError(validationError);
      setFile(null);
      return;
    }
    setError(null);
    setFile(selected);
  };

  const handleClear = () => {
    setFile(null);
    setError(null);
  };

  const handleParse = async () => {
    if (!file) return;
    setParsing(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);

      // Uses VITE_API_BASE_URL if set in .env, otherwise defaults to relative path /api/v1/parse
      const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || "";
      const response = await fetch(`${apiBaseUrl}/api/v1/parse`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Server responded with status " + response.status);
      }
      const data = await response.json();
      setEvents(data.events);
      setActiveView("sandbox");
    } catch (err) {
      setError(
        err instanceof Error
          ? "Failed to parse syllabus: " + err.message
          : "Failed to parse syllabus. Please try again."
      );
    } finally {
      setParsing(false);
    }
  };

  const handleEventChange = (id, field, value) => {
    setEvents((prev) =>
      prev.map((e) => (e.id === id ? { ...e, [field]: value } : e))
    );
  };

  const handleEventDelete = (id) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
  };

  const handleConfirm = () => {
    setCalendarConfirmed(true);
    setActiveView("calendar");
  };

  const handleExport = () => {
    downloadICS(events);
  };

  const handleNavigate = (view) => {
    if (view === "upload") {
      setCalendarConfirmed(false);
    }
    setActiveView(view);
  };

  const meta = VIEW_META[activeView] || VIEW_META.upload;

  return (
    <div className="flex h-screen w-full bg-slate-100 text-slate-900">
      <div className="flex w-full flex-col md:flex-row">
        <div className="md:w-64 md:shrink-0">
          <Sidebar
            active={activeView === "sandbox" ? "upload" : activeView}
            onNavigate={handleNavigate}
          />
        </div>
        <main className="flex flex-1 flex-col overflow-y-auto">
          <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 px-6 py-4 backdrop-blur md:px-10">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900">
                  {meta.title}
                </h1>
                <p className="mt-0.5 text-sm text-slate-500">{meta.subtitle}</p>
              </div>
              <span className="hidden rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-600 sm:inline-block">
                No login required
              </span>
            </div>
          </header>
          <div className="flex-1 px-6 py-8 md:px-10">
            {activeView === "upload" && (
              <div className="mx-auto max-w-3xl space-y-6">
                {parsing ? (
                  <ParsingLoader />
                ) : (
                  <>
                    <Dropzone
                      file={file}
                      onFileSelected={handleFileSelected}
                      onClear={handleClear}
                      onParse={handleParse}
                      parsing={parsing}
                    />
                    {error && (
                      <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="mt-0.5 h-5 w-5 shrink-0 text-red-500"
                        >
                          <circle cx="12" cy="12" r="10" />
                          <line x1="12" y1="8" x2="12" />
                          <line x1="12" y1="16" x2="12.01" y2="16" />
                        </svg>
                        <p className="text-sm font-medium text-red-700">{error}</p>
                      </div>
                    )}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      {[
                        {
                          title: "1. Upload",
                          desc: "Drop a PDF or DOCX syllabus.",
                          icon: (
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="h-5 w-5"
                            >
                              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                              <polyline points="17 8 12 3 7 8" />
                              <line x1="12" y1="3" x2="12" y2="15" />
                            </svg>
                          ),
                        },
                        {
                          title: "2. Parse",
                          desc: "We extract dates and events.",
                          icon: (
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="h-5 w-5"
                            >
                              <path d="M12 2v4" />
                              <path d="M12 18v4" />
                              <path d="m4.93 4.93 2.83 2.83" />
                              <path d="m16.24 16.24 2.83 2.83" />
                              <path d="M2 12h4" />
                              <path d="M18 12h4" />
                            </svg>
                          ),
                        },
                        {
                          title: "3. Export",
                          desc: "Download an .ics calendar file.",
                          icon: (
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="h-5 w-5"
                            >
                              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                              <polyline points="7 10 12 15 17 10" />
                              <line x1="12" y1="15" x2="12" y2="3" />
                            </svg>
                          ),
                        },
                      ].map((step) => (
                        <div
                          key={step.title}
                          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                        >
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                            {step.icon}
                          </div>
                          <p className="mt-3 text-sm font-semibold text-slate-800">
                            {step.title}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {step.desc}
                          </p>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
            {activeView === "sandbox" && (
              <div className="mx-auto max-w-4xl">
                <Sandbox
                  events={events}
                  onEventChange={handleEventChange}
                  onEventDelete={handleEventDelete}
                  onConfirm={handleConfirm}
                />
              </div>
            )}
            {activeView === "calendar" && (
              <div className="mx-auto max-w-5xl">
                <CalendarView
                  events={calendarConfirmed ? events : []}
                  onExport={handleExport}
                />
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}