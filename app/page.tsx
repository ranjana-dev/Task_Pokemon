"use client";

import { useEffect, useMemo, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  fetchAllIndex, fetchNamesByType, fetchPageDetails, fetchPokemonDetails, getIdFromUrl, PokemonDetails, PokemonType
} from "@/lib/api";
import SearchBar from "@/components/SearchBar";
import FilterSelect from "@/components/FilterSelect";
import SortSelect, { SortKey } from "@/components/SortSelect";
import PokemonCard from "@/components/PokemonCard";
import Pagination from "@/components/Pagination";
import SkeletonCard from "@/components/SkeletonCard";
import ErrorState from "@/components/ErrorState";
import { useFavorites } from "@/hooks/useFavorites";
import { FixedSizeList as List } from "react-window";
import { useScrollRestoration } from "@/hooks/useScrollRestoration";

const PER_PAGE = 10;

export default function HomePage() {
  useScrollRestoration();
  const router = useRouter();
  const sp = useSearchParams();
  const q = (sp.get("q") ?? "").toLowerCase();
  const type = (sp.get("type") ?? "") as PokemonType | "";
  const sort = (sp.get("sort") as SortKey) || "id-asc";
  const page = Math.max(1, Number(sp.get("page") || 1));
  const onlyFav = sp.get("fav") === "1";
  const { has, toggle, favorites } = useFavorites();
  const abortRef = useRef<AbortController | null>(null);

  const setParam = (updates: Record<string, string | number | undefined | null>) => {
    const next = new URLSearchParams(sp.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (v === undefined || v === null || v === "" || v === 0) next.delete(k);
      else next.set(k, String(v));
    });
    // reset to page 1 when filters change
    if ("q" in updates || "type" in updates || "sort" in updates || "fav" in updates) next.set("page", "1");
    router.push(`/?${next.toString()}`);
  };

  // 1) Base index of all (name,url)
  const indexQuery = useQuery({
    queryKey: ["index"],
    queryFn: ({ signal }) => fetchAllIndex(signal),
    staleTime: 1000 * 60 * 10,
  });

  // 2) If a type filter is present, get allowed names for that type
  const typeQuery = useQuery({
    queryKey: ["type", type],
    queryFn: ({ signal }) => type ? fetchNamesByType(type, signal) : Promise.resolve<string[]>([]),
    enabled: !!type,
    staleTime: 1000 * 60 * 10,
  });

  const filteredNames = useMemo(() => {
    if (!indexQuery.data) return [];
    let names = indexQuery.data.map(i => i.name);

    if (type && typeQuery.data) {
      const allowed = new Set(typeQuery.data);
      names = names.filter(n => allowed.has(n));
    }

    if (q) names = names.filter(n => n.includes(q));
    if (onlyFav) names = names.filter(n => favorites.includes(n));

    // Sort using id or name
    const byId = (a: string, b: string) => {
      const ia = getIdFromUrl(indexQuery.data!.find(i => i.name === a)!.url);
      const ib = getIdFromUrl(indexQuery.data!.find(i => i.name === b)!.url);
      return ia - ib;
    };
    names.sort((a, b) => {
      if (sort === "name-asc") return a.localeCompare(b);
      if (sort === "name-desc") return b.localeCompare(a);
      if (sort === "id-desc") return -byId(a, b);
      return byId(a, b); // id-asc
    });

    return names;
  }, [indexQuery.data, type, typeQuery.data, q, sort, onlyFav, favorites]);

  const total = filteredNames.length;
  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
  const start = (page - 1) * PER_PAGE;
  const pageNames = useMemo(
  () => filteredNames.slice(start, start + PER_PAGE),
  [filteredNames, start]
);


  // 3) Fetch details for current page (abort on change)
  const detailsQuery = useQuery({
   queryKey: ["page-details", pageNames.join(",")],

    queryFn: async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        return await fetchPageDetails(pageNames, controller.signal);
      } finally {
        abortRef.current = null;
      }
    },
   enabled: Boolean(indexQuery.data && pageNames.length > 0),

    staleTime: 1000 * 30,
  });

  const isVirtual = total >= 100;

  return (
    <div className="space-y-4" role="region" aria-label="Pokémon list">
      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
        <div className="sm:col-span-2">
          <SearchBar
            initial={q}
            onDebouncedChange={(v) => setParam({ q: v || null })}
          />
        </div>
        <FilterSelect value={type} onChange={(v) => setParam({ type: v || null })} />
        <SortSelect value={sort} onChange={(v) => setParam({ sort: v })} />
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input
            type="checkbox"
            checked={onlyFav}
            onChange={(e) => setParam({ fav: e.target.checked ? 1 : null })}
          />
          Favorites only
        </label>
      </div>

      {/* Loading / Error / Empty states for index */}
      {indexQuery.isLoading && (
        <div className="grid gap-3">{Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}</div>
      )}
      {indexQuery.isError && <ErrorState onRetry={() => indexQuery.refetch()} />}

      {indexQuery.data && total === 0 && (
        <div className="rounded-2xl border p-6 text-center">
          <p className="mb-2 font-medium">No results found.</p>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">Try a different search or clear filters.</p>
        </div>
      )}

      {/* List */}
      {indexQuery.data && total > 0 && (
        <>
          {!isVirtual && (
            <div className="grid gap-3">
              {detailsQuery.isLoading && Array.from({ length: PER_PAGE }).map((_, i) => <SkeletonCard key={i} />)}
              {detailsQuery.isError && <ErrorState onRetry={() => detailsQuery.refetch()} />}
              {detailsQuery.data?.map((p: PokemonDetails) => (
                <PokemonCard
                  key={p.name}
                  name={p.name}
                  id={p.id}
                  img={p.sprites.front_default}
                  types={p.types.map(t => t.type.name)}
                  isFavorite={has(p.name)}
                  onToggleFavorite={() => toggle(p.name)}
                />
              ))}
            </div>
          )}

          {isVirtual && (
            <List
              height={600}
              width={"100%"}
              itemCount={total}
              itemSize={88}
              className="rounded-2xl border"
            >
           {({ index, style }) => {
  const name = filteredNames[index];
  const idxItem = indexQuery.data!.find(i => i.name === name)!;
  const id = getIdFromUrl(idxItem.url);

  const { data } = useQuery({
    queryKey: ["pokemon-card", name],
    queryFn: ({ signal }) => fetchPokemonDetails(name, signal),
    staleTime: 1000 * 60 * 5,
  });

  return (
    <div style={style} className="border-b last:border-b-0 p-2">
      <PokemonCard
        name={name}
        id={id}
        img={data?.sprites?.front_default}
        types={data?.types?.map(t => t.type.name) ?? []}
        isFavorite={has(name)}
        onToggleFavorite={() => toggle(name)}
      />
    </div>
  );
}}
            </List>
          )}

          {!isVirtual && (
            <div className="pt-2">
              <Pagination page={page} totalPages={totalPages} onPage={(p) => setParam({ page: p })} />
            </div>
          )}
        </>
      )}
    </div>
  );
}
