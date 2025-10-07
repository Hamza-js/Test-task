"use client";

import { useSearchParams } from "next/navigation";
import FiltersBar from "@/components/FiltersBar";
import BusinessList from "@/components/BusinessList";

type Biz = {
  id: string;
  name: string;
  category: string | null;
  city: string | null;
  owner: string;
  created_at: string;
};

export default function HomeClient({
  initialItems,
  categories,
}: {
  initialItems: Biz[];
  categories: string[];
}) {
  const sp = useSearchParams();

  const q = (sp.get("q") ?? "").trim();
  const category = (sp.get("category") ?? "").trim();
  const city = (sp.get("city") ?? "").trim();

  return (
    <>
      <FiltersBar initialCategories={categories} />
      <BusinessList
        initialItems={initialItems}
        activeFilters={{ q, category, city }}
      />
    </>
  );
}
