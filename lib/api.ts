const BASE = "https://pokeapi.co/api/v2";

export type PokemonIndexItem = { name: string; url: string };
export type PokemonDetails = {
  id: number; name: string;
  sprites: { front_default: string | null };
  types: { slot: number; type: { name: string } }[];
};

export const POKEMON_TYPES = [
  "normal","fire","water","electric","grass","ice","fighting","poison","ground",
  "flying","psychic","bug","rock","ghost","dragon","dark","steel","fairy"
] as const;
export type PokemonType = typeof POKEMON_TYPES[number];

export function getIdFromUrl(url: string) {
  const m = url.match(/\/pokemon\/(\d+)\//);
  return m ? Number(m[1]) : NaN;
}

// Fetch all names/urls once (cheap ~1–2KB per 1k)
export async function fetchAllIndex(signal?: AbortSignal): Promise<PokemonIndexItem[]> {
  const res = await fetch(`${BASE}/pokemon?limit=100000&offset=0`, { signal });
  if (!res.ok) throw new Error("Failed to load index");
  const data = await res.json();
  return data.results as PokemonIndexItem[];
}

// Filter by type using /type/:type → list of pokemon {pokemon:{name,url}}
export async function fetchNamesByType(type: PokemonType, signal?: AbortSignal): Promise<string[]> {
  const res = await fetch(`${BASE}/type/${type}`, { signal });
  if (!res.ok) throw new Error("Failed to load type");
  const data = await res.json();
  return (data.pokemon as Array<{ pokemon: { name: string } }>).map(p => p.pokemon.name);
}

export async function fetchPokemonDetails(nameOrId: string | number, signal?: AbortSignal): Promise<PokemonDetails> {
  const res = await fetch(`${BASE}/pokemon/${nameOrId}`, { signal, cache: "force-cache" });
  if (!res.ok) throw new Error("Failed to load Pokémon");
  return res.json();
}

// Page loader: given names for this page, fetch details (abortable)
export async function fetchPageDetails(
  names: string[],
  signal?: AbortSignal
): Promise<PokemonDetails[]> {
  const promises = names.map(n => fetchPokemonDetails(n, signal));
  return Promise.all(promises);
}
