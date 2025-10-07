import { serverClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import ManageBusinesses from "@/components/ManageBusinesses";

export default async function ManagePage() {
  const supabase = serverClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/sign-in?next=/manage");

  const { data: items = [], error } = await supabase
    .from("businesses")
    .select("id,name,category,city,owner,created_at")
    .eq("owner", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to load user's businesses:", error.message);
  }

  const safeItems = items ?? [];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">
          Manage your businesses
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Add, edit, or remove your listings. Changes reflect instantly across
          the site.
        </p>
      </div>
      <ManageBusinesses initialItems={safeItems} />
    </main>
  );
}
