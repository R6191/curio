"use client";

const BADGE: Record<string, { label: string; className: string }> = {
  RSS:    { label: "RSS",    className: "bg-orange-100 text-orange-700" },
  REDDIT: { label: "Reddit", className: "bg-red-100 text-red-700" },
  GITHUB: { label: "GitHub", className: "bg-gray-100 text-gray-700" },
  QIITA:  { label: "Qiita",  className: "bg-green-100 text-green-700" },
};

export function SourceBadge({ type }: { type: string }) {
  const b = BADGE[type] ?? { label: type, className: "bg-zinc-100 text-zinc-600" };
  return (
    <span className={`inline-block rounded px-1.5 py-0.5 text-xs font-medium ${b.className}`}>
      {b.label}
    </span>
  );
}
