"use client";
import { useFavorites } from "@/hooks/useFavorites";
import Link from "next/link";

export default function FavoritesPage() {
  const { favorites } = useFavorites();
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Favorites</h1>
      {favorites.length === 0 ? (
        <div className="rounded-2xl border p-6 text-center">
          <p>No favorites yet.</p>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">Mark ★ on any Pokémon to see it here.</p>
          <div className="pt-3">
            <Link href="/" className="rounded-xl border px-3 py-1 text-sm underline-offset-4 hover:underline">Go to list</Link>
          </div>
        </div>
      ) : (
        <ul className="list-inside list-disc">
          {favorites.sort().map(name => (
            <li key={name} className="capitalize">
              <Link href={`/pokemon/${name}`} className="underline-offset-4 hover:underline">{name}</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
