// app/add/page.tsx
import { serverClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AddBusinessForm from "@/components/AddBusinessForm";
import { ShieldCheck } from "lucide-react";

export default async function AddPage() {
  const supabase = serverClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/sign-in?next=/add");

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Add your business
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Create a listing that shows up instantly on the home page via
            Realtime.
          </p>
        </div>
        <div className="hidden items-center gap-2 rounded-xl border bg-white px-3 py-2 text-xs text-slate-600 sm:flex">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          RLS enforced
        </div>
      </div>

      <AddBusinessForm />
    </main>
  );
}
