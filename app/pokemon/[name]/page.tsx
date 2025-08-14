"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { fetchPokemonDetails } from "@/lib/api";
import { useFavorites } from "@/hooks/useFavorites";
import { useEffect, useState } from "react";
import { z } from "zod";

const noteSchema = z.object({ note: z.string().min(3, "Note must be at least 3 characters") });

export default function PokemonDetailPage() {
//   const { name } = useParams<{ name: string }>();
  const router = useRouter();
  const { has, toggle } = useFavorites();

const { name: rawName } = useParams<{ name: string }>();
const name = String(rawName); // ensures primitive string

const q = useQuery({
  queryKey: ["pokemon", name],
  queryFn: ({ signal }) => fetchPokemonDetails(name, signal),
  enabled: Boolean(name),
  staleTime: 1000 * 60,
  refetchOnWindowFocus: false,
  refetchOnMount: false,
  refetchOnReconnect: false,
});


  // Notes persisted per Pokémon
  const storageKey = `note:${name}`;
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try { setNote(localStorage.getItem(storageKey) || ""); } catch {}
  }, [storageKey]);

  function saveNote() {
    const res = noteSchema.safeParse({ note });
    if (!res.success) { setError(res.error.errors[0].message); return; }
    setError(null);
    try { localStorage.setItem(storageKey, note); } catch {}
  }

  if (q.isLoading) return <div className="grid gap-3">{Array.from({length:3}).map((_,i)=><div key={i} className="h-6 w-40 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />)}</div>;
  if (q.isError) return <div className="rounded-2xl border p-6 text-center">
    <p className="mb-3">Failed to load Pokémon.</p>
    <button onClick={() => q.refetch()} className="rounded-xl border px-3 py-1 text-sm">Retry</button>
  </div>;

  const p = q.data!;

  console.log(p.sprites.front_default , "ppppp222")


  return (
    <div className="space-y-6">
      <button onClick={() => router.back()} className="rounded-xl border px-3 py-1 text-sm">← Back</button>

      <div className="flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
             <img src={p.sprites.other?.dream_world?.front_default ?? p.sprites.front_default} alt={p.name} className="h-20 w-20" />
        <div>
          <h1 className="text-2xl font-bold capitalize">{p.id}. {p.name}</h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">{p.types.map(t => t.type.name).join(" • ")}</p>
        </div>
        <div className="ml-auto">
          {/* <button
            onClick={() => toggle(p.name)}
            aria-pressed={has(p.name)}
            className={`rounded-xl border px-3 py-1 text-sm ${has(p.name) ? "bg-red-100 dark:bg-red-900/30" : ""}`}
          >
            {has(p.name) ? "★ Favorited" : "☆ Favorite"}
          </button> */}
        </div>
      </div>

      <section className="space-y-2">
        <h2 className="font-semibold">Add a note</h2>
        <textarea
          value={note}
          onChange={e => setNote(e.target.value)}
          className="w-full rounded-xl border p-3 dark:bg-zinc-900"
          rows={4}
          placeholder="What do you like about this Pokémon?"
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex gap-2">
          <button onClick={saveNote} className="rounded-xl border px-3 py-1 text-sm">Save note</button>
          <button onClick={() => { setNote(""); localStorage.removeItem(storageKey); }} className="rounded-xl border px-3 py-1 text-sm">Clear</button>
        </div>
      </section>
    </div>
  );
}
