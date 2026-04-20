"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { SearchResult } from "@/lib/types";

export function SearchBar({ autoFocus = false, variant = "hero" }: { autoFocus?: boolean; variant?: "hero" | "header" }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cursor, setCursor] = useState(-1);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    const query = q.trim();
    if (query.length < 1) {
      setResults([]);
      return;
    }
    setLoading(true);
    const ctrl = new AbortController();
    const id = setTimeout(async () => {
      try {
        const resp = await fetch("/api/search?q=" + encodeURIComponent(query), { signal: ctrl.signal });
        const data = await resp.json();
        setResults(data.results || []);
        setOpen(true);
        setCursor(-1);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => {
      ctrl.abort();
      clearTimeout(id);
    };
  }, [q]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  function pick(r: SearchResult) {
    router.push(`/company/${encodeURIComponent(r.symbol)}`);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setCursor((c) => Math.min(results.length - 1, c + 1));
      setOpen(true);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setCursor((c) => Math.max(-1, c - 1));
    } else if (e.key === "Enter") {
      if (cursor >= 0 && results[cursor]) {
        pick(results[cursor]);
      } else if (results[0]) {
        pick(results[0]);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  const heroStyle = variant === "hero";

  return (
    <div ref={boxRef} className="relative w-full">
      <div className={heroStyle ? "relative" : "relative"}>
        <svg
          className={`absolute left-4 top-1/2 -translate-y-1/2 text-text-muted ${heroStyle ? "w-5 h-5" : "w-4 h-4"}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={onKeyDown}
          onFocus={() => results.length && setOpen(true)}
          placeholder={heroStyle ? "Search any NSE / BSE company — e.g. Reliance, TCS, HDFC Bank" : "Search ticker or company…"}
          className={`w-full bg-bg-elevated border border-border-subtle rounded-lg pl-12 pr-12 text-text placeholder:text-text-dim focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/50 transition ${
            heroStyle ? "h-14 text-base" : "h-10 text-sm"
          }`}
        />
        {loading && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2">
            <div className="w-4 h-4 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          </div>
        )}
      </div>

      {open && results.length > 0 && (
        <div className="absolute z-20 w-full mt-2 bg-bg-elevated border border-border rounded-lg shadow-2xl overflow-hidden">
          {results.map((r, i) => (
            <button
              type="button"
              key={r.symbol}
              onMouseEnter={() => setCursor(i)}
              onClick={() => pick(r)}
              className={`w-full flex items-center justify-between px-4 py-2.5 text-left transition ${
                i === cursor ? "bg-bg-subtle" : "hover:bg-bg-subtle"
              } ${i !== 0 ? "border-t border-border-subtle" : ""}`}
            >
              <div className="min-w-0">
                <div className="text-sm font-medium text-text truncate">{r.name}</div>
                <div className="text-xs text-text-muted font-mono mt-0.5">{r.symbol}</div>
              </div>
              <span className="text-[10px] uppercase tracking-wider text-text-dim px-2 py-0.5 border border-border-subtle rounded">
                {r.exchange === "NSI" ? "NSE" : r.exchange}
              </span>
            </button>
          ))}
        </div>
      )}

      {open && !loading && q.trim() && results.length === 0 && (
        <div className="absolute z-20 w-full mt-2 bg-bg-elevated border border-border rounded-lg px-4 py-6 text-center">
          <div className="text-sm text-text-muted">No Indian listings match “{q}”.</div>
          <div className="text-xs text-text-dim mt-1">Try the NSE ticker (e.g. RELIANCE, TCS) or full company name.</div>
        </div>
      )}
    </div>
  );
}
