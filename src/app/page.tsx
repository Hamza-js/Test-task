import { serverClient } from "@/lib/supabase/server";
import { Suspense } from "react";
import HomeClient from "@/components/HomeClient";
import { SkeletonCard } from "@/components/Skeletons";
import HomeHero from "@/components/HomeHero";

export default async function Home() {
  const supabase = serverClient();

  // Fetch initial data (unfiltered; client will handle filters from URL)
  const { data, error } = await supabase
    .from("businesses")
    .select("id,name,category,city,owner,created_at")
    .order("created_at", { ascending: false })
    .limit(60);

  if (error) {
    console.error("Failed to load businesses:", error.message);
  }
  const initialData = data ?? [];

  const categories = Array.from(
    new Set(initialData.map((b) => b.category).filter(Boolean))
  ).sort();

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-slate-100">
      <HomeHero />
      <div className="mx-auto max-w-6xl px-4 pb-16">
        <Suspense
          fallback={
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          }
        >
          {/* All search param reading happens inside this client component */}
          <HomeClient initialItems={initialData} categories={categories} />
        </Suspense>
      </div>
    </div>
  );
}
