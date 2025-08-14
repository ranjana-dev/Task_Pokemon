"use client";
import { POKEMON_TYPES, PokemonType } from "@/lib/api";

export default function FilterSelect({
  value, onChange,
}: { value: PokemonType | ""; onChange: (v: PokemonType | "") => void }) {
  return (
    <select
      value={value}
      onChange={e => onChange((e.target.value || "") as PokemonType | "")}
      className="rounded-xl border px-3 py-2 dark:bg-zinc-900"
      aria-label="Filter by type"
    >
      <option value="">All types</option>
      {POKEMON_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
    </select>
  );
}
