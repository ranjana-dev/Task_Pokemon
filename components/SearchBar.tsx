"use client";
import { useEffect, useRef, useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";

export default function SearchBar({
  initial,
  onDebouncedChange,
  placeholder = "Search Pokémon...",
}: {
  initial: string;
  onDebouncedChange: (v: string) => void;
  placeholder?: string;
}) {
  const [val, setVal] = useState(initial);
  const debounced = useDebounce(val, 400);
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => { onDebouncedChange(debounced.trim()); }, [debounced]);
  useEffect(() => { ref.current?.focus(); }, []);

  return (
    <input
      ref={ref}
      value={val}
      onChange={e => setVal(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-xl border px-3 py-2 outline-none focus:ring dark:bg-zinc-900"
      aria-label="Search Pokémon by name"
    />
  );
}
