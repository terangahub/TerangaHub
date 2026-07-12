"use client";
import { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { searchListings, listings } from "@/lib/mock-data";
import type { Listing, Category } from "@/lib/types";
import ListingCard from "@/components/ui/ListingCard";

const TRENDING = ["Thiéboudienne", "Vue mer", "Poterie", "Surf", "Almadies", "Boutique hotel"];
const RECENT   = ["Le Djembé", "Surf Ngor"];

const CATS: { label: string; value: Category | "all" }[] = [
  { label: "All",          value: "all"         },
  { label: "Restaurants",  value: "restaurants" },
  { label: "Hotels",       value: "hotels"      },
  { label: "Activities",   value: "activities"  },
];

function Inner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [query, setQuery]       = useState(searchParams.get("q") ?? "");
  const [cat, setCat]           = useState<Category | "all">("all");
  const [results, setResults]   = useState<Listing[] | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const q = searchParams.get("q") ?? "";
    setQuery(q);
    setResults(q.trim() ? searchListings(q) : null);
  }, [searchParams]);

  function go(q: string) {
    if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`);
  }

  const filtered = results
    ? (cat === "all" ? results : results.filter((l) => l.category === cat))
    : null;

  return (
    <div className="page-wrap page-pad" style={{ maxWidth: "820px" }}>
      {/* Search input */}
      <div className="pt-8 pb-7">
        <div className="flex">
          <label
            className="flex flex-1 items-center gap-3 px-5 py-4 cursor-text"
            style={{
              background: "var(--c-surface)",
              border: "1.5px solid var(--c-line-2)",
              borderRight: "none",
              borderRadius: "var(--r-xl) 0 0 var(--r-xl)",
              boxShadow: "var(--s-sm)",
            }}
          >
            <Search size={16} style={{ color: "var(--c-text-4)", flexShrink: 0 }} />
            <input
              ref={inputRef}
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && go(query)}
              placeholder="Restaurants, hotels, activities…"
              className="flex-1 bg-transparent outline-none text-[15px]"
              style={{ color: "var(--c-text)" }}
            />
            {query && (
              <button onClick={() => { setQuery(""); setResults(null); router.push("/search"); }}>
                <X size={14} style={{ color: "var(--c-text-4)" }} />
              </button>
            )}
          </label>
          <button
            onClick={() => go(query)}
            className="px-6 text-[14px] font-semibold text-white transition-all active:scale-95"
            style={{ background: "var(--c-accent)", borderRadius: "0 var(--r-xl) var(--r-xl) 0" }}
          >
            Search
          </button>
        </div>
      </div>

      {/* Category filter (results only) */}
      {filtered !== null && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar mb-5 pb-1">
          {CATS.map(({ label, value }) => (
            <button
              key={value}
              onClick={() => setCat(value)}
              className="flex-shrink-0 px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-all active:scale-95"
              style={{
                background: cat === value ? "var(--c-accent)" : "var(--c-tint)",
                color: cat === value ? "white" : "var(--c-text-3)",
                border: `1px solid ${cat === value ? "var(--c-accent)" : "var(--c-line)"}`,
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {/* Empty state */}
      {filtered === null && (
        <div className="space-y-9 pb-14">
          {RECENT.length > 0 && (
            <section>
              <p className="text-[11px] font-bold uppercase tracking-widest mb-3" style={{ color: "var(--c-text-4)" }}>Recent</p>
              <div className="flex flex-wrap gap-2">
                {RECENT.map((t) => (
                  <button
                    key={t}
                    onClick={() => go(t)}
                    className="flex items-center gap-2 px-4 py-2 rounded-full text-[13px] transition-all hover:opacity-80"
                    style={{ background: "var(--c-tint)", color: "var(--c-text-3)", border: "1px solid var(--c-line)" }}
                  >
                    <Search size={11} /> {t}
                  </button>
                ))}
              </div>
            </section>
          )}
          <section>
            <p className="text-[11px] font-bold uppercase tracking-widest mb-3" style={{ color: "var(--c-text-4)" }}>Trending</p>
            <div className="flex flex-wrap gap-2">
              {TRENDING.map((t) => (
                <button
                  key={t}
                  onClick={() => go(t)}
                  className="px-4 py-2 rounded-full text-[13px] font-semibold transition-all hover:opacity-80 active:scale-95"
                  style={{ background: "var(--c-accent-faint)", color: "var(--c-accent)", border: "1px solid var(--c-accent-subtle)" }}
                >
                  {t}
                </button>
              ))}
            </div>
          </section>
          <section>
            <p className="text-[11px] font-bold uppercase tracking-widest mb-4" style={{ color: "var(--c-text-4)" }}>Browse all</p>
            <div className="space-y-1">
              {listings.slice(0, 6).map((l) => <ListingCard key={l.id} listing={l} variant="compact" />)}
            </div>
          </section>
        </div>
      )}

      {/* No results */}
      {filtered !== null && filtered.length === 0 && (
        <div className="text-center py-20">
          <p className="text-[40px] mb-3">🔍</p>
          <p className="font-bold text-[18px] mb-1.5" style={{ color: "var(--c-text)" }}>No results</p>
          <p className="text-[14px]" style={{ color: "var(--c-text-3)" }}>Try different keywords or browse by category</p>
        </div>
      )}

      {/* Results */}
      {filtered !== null && filtered.length > 0 && (
        <div className="pb-14">
          <p className="text-[12px] mb-5" style={{ color: "var(--c-text-4)" }}>
            {filtered.length} result{filtered.length !== 1 ? "s" : ""} for &ldquo;{query}&rdquo;
          </p>
          {filtered[0] && <div className="mb-4"><ListingCard listing={filtered[0]} variant="wide" /></div>}
          {filtered.length > 1 && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "1.25rem" }}>
              {filtered.slice(1).map((l) => <ListingCard key={l.id} listing={l} />)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return <Suspense><Inner /></Suspense>;
}
