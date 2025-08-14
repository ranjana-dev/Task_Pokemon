"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function useScrollRestoration() {
  const path = usePathname();
  useEffect(() => {
    const key = `scroll:${path}`;
    const y = sessionStorage.getItem(key);
    if (y) window.scrollTo(0, Number(y));
    const onBeforeUnload = () => sessionStorage.setItem(key, String(window.scrollY));
    const onRouteLeave = () => sessionStorage.setItem(key, String(window.scrollY));
    window.addEventListener("beforeunload", onBeforeUnload);
    window.addEventListener("pagehide", onRouteLeave);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      window.removeEventListener("pagehide", onRouteLeave);
      sessionStorage.setItem(key, String(window.scrollY));
    };
  }, [path]);
}
