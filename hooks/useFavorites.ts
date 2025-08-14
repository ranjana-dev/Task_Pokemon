import { useEffect, useState } from "react";

const KEY = "favorites:v1";

export function useFavorites() {
  const [fav, setFav] = useState<Record<string, true>>({});

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      setFav(raw ? JSON.parse(raw) : {});
    } catch {}
  }, []);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(fav)); } catch {}
  }, [fav]);

  function toggle(name: string) {
    // optimistic: update immediately
    setFav(prev => {
      const next = { ...prev };
      if (next[name]) delete next[name]; else next[name] = true;
      return next;
    });
  }

  const list = Object.keys(fav);
  const has = (name: string) => !!fav[name];
  return { favorites: list, has, toggle };
}
