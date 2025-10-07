// components/FiltersBar.tsx
"use client";

import { useDebouncedCallback } from "use-debounce";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { Filter } from "lucide-react";
import { useMemo } from "react";

export default function FiltersBar({
  initialCategories,
}: {
  initialCategories: string[];
}) {
  const sp = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const q = sp.get("q") ?? "";
  const category = sp.get("category") ?? "all";
  const city = sp.get("city") ?? "";

  const setParam = (key: string, value: string) => {
    const params = new URLSearchParams(sp.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const debouncedSet = useDebouncedCallback(setParam, 250);

  const cats = useMemo(() => {
    const base = ["all", ...initialCategories.filter(Boolean)];
    return Array.from(new Set(base));
  }, [initialCategories]);

  return (
    <div className="sticky top-0 z-10 -mt-6 bg-gradient-to-b from-white/90 to-white/70 backdrop-blur supports-[backdrop-filter]:bg-white/50">
      <div className="mx-auto max-w-6xl px-4 pb-3">
        <div className="grid gap-3 pt-3 sm:grid-cols-3">
          <Input
            placeholder="Search by name…"
            defaultValue={q}
            onChange={(e) => debouncedSet("q", e.target.value)}
            className="rounded-2xl"
          />
          <Input
            placeholder="Filter by city…"
            defaultValue={city}
            onChange={(e) => debouncedSet("city", e.target.value)}
            className="rounded-2xl"
          />
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="justify-between rounded-2xl">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4" />
                  Category
                </div>
                <Badge variant="secondary" className="rounded-xl">
                  {category || "all"}
                </Badge>
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-64">
              <div className="grid gap-1">
                {cats.map((c) => (
                  <Button
                    key={c}
                    variant={c === category ? "default" : "ghost"}
                    className="justify-start"
                    onClick={() => setParam("category", c)}
                  >
                    {c}
                  </Button>
                ))}
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>
      <div id="list" />
    </div>
  );
}
