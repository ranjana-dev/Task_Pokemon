"use client";
export type SortKey = "name-asc" | "name-desc" | "id-asc" | "id-desc";
export default function SortSelect({ value, onChange }:{
  value: SortKey; onChange:(v: SortKey)=>void
}) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value as SortKey)}
      className="rounded-xl border px-3 py-2 dark:bg-zinc-900"
      aria-label="Sort"
    >
      <option value="id-asc">ID ↑</option>
      <option value="id-desc">ID ↓</option>
      <option value="name-asc">Name A–Z</option>
      <option value="name-desc">Name Z–A</option>
    </select>
  );
}
