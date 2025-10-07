// components/BusinessList.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { browserClient } from "@/lib/supabase/client";
import BusinessCard from "@/components/BusinessCard";
import { toast } from "sonner";

type Biz = {
  id: string;
  name: string;
  category: string | null;
  city: string | null;
  owner: string;
  created_at: string;
};

export default function BusinessList({
  initialItems,
  activeFilters,
}: {
  initialItems: Biz[];
  activeFilters: { q?: string; category?: string; city?: string };
}) {
  const supabase = browserClient();
  const [items, setItems] = useState<Biz[]>(initialItems);

  // Realtime inserts
  useEffect(() => {
    const channel = supabase
      .channel("businesses-inserts")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "businesses" },
        (payload) => {
          const biz = payload.new as Biz;
          setItems((prev) => {
            if (prev.some((b) => b.id === biz.id)) return prev;
            toast.success("New business added", { description: biz.name });
            return [biz, ...prev];
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  // Client-side filter to keep realtime consistent with current view
  const filtered = useMemo(() => {
    const q = (activeFilters.q ?? "").toLowerCase();
    const cat = (activeFilters.category ?? "all").toLowerCase();
    const city = (activeFilters.city ?? "").toLowerCase();

    return items.filter((b) => {
      const nameOk = q ? b.name.toLowerCase().includes(q) : true;
      const catOk =
        !cat || cat === "all" ? true : (b.category ?? "").toLowerCase() === cat;
      const cityOk = city ? (b.city ?? "").toLowerCase().includes(city) : true;
      return nameOk && catOk && cityOk;
    });
  }, [items, activeFilters]);

  if (!filtered.length) {
    return (
      <div className="mt-8 rounded-3xl border border-dashed bg-white p-10 text-center text-slate-600">
        <div className="text-lg font-medium">
          No businesses match your filters
        </div>
        <div className="mt-1 text-sm">
          Try clearing filters — or{" "}
          <a className="underline" href="/add">
            add a new business
          </a>
          .
        </div>
      </div>
    );
  }

  return (
    <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {filtered.map((b) => (
        <BusinessCard key={b.id} biz={b} />
      ))}
    </div>
  );
}
