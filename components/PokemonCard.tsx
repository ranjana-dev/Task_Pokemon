"use client";
import Link from "next/link";

export default function PokemonCard({
  name, id, img, types, isFavorite, onToggleFavorite,
}:{
  name: string; id: number; img: string | null; types: string[];
  isFavorite: boolean; onToggleFavorite: ()=>void;
}) {

      console.log(img , "ppppp1111 ")

  return (
    <div className="flex items-center justify-between rounded-2xl border p-3 hover:shadow-sm">
      <Link href={`/pokemon/${name}`} className="flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img ?? "/pokeball.svg"} alt={name} className="h-12 w-12" />
        
        <div>
          <div className="font-semibold capitalize">{id}. {name}</div>
          <div className="text-xs text-zinc-600 dark:text-zinc-400">{types.join(" • ")}</div>
        </div>
      </Link>
      <button
        onClick={onToggleFavorite}
        aria-pressed={isFavorite}
        aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
        className={`rounded-xl border px-3 py-1 text-sm ${isFavorite ? "bg-red-100 dark:bg-red-900/30" : ""}`}
      >
        {isFavorite ? "★ Favorited" : "☆ Favorite"}
      </button>
    </div>
  );
}
