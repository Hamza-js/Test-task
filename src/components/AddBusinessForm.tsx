"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { browserClient } from "@/lib/supabase/client";
import { z } from "zod";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Loader2, Building2 } from "lucide-react";
import { toast } from "sonner";

const CATEGORIES = [
  "Food & Drink",
  "Beauty",
  "Fashion",
  "Services",
  "Health",
  "Technology",
  "Arts & Culture",
  "Home",
  "Education",
  "Other",
] as const;

const schema = z.object({
  name: z.string().min(2, "Business name is too short"),
  category: z.string().min(2, "Please choose a category"),
  city: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function AddBusinessForm() {
  const supabase = browserClient();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", category: "", city: "" },
  });

  async function onSubmit(values: FormValues) {
    try {
      setSubmitting(true);

      const payload = {
        name: values.name.trim(),
        category: values.category.trim(),
        city: values.city?.trim() || null,
      };

      const { error } = await supabase
        .from("businesses")
        .insert([payload])
        .select("id")
        .single();

      if (error) {
        const msg = error.message?.toLowerCase?.() || "";
        if (msg.includes("row level security") || msg.includes("rls")) {
          throw new Error(
            "Write blocked by RLS. Are you signed in and is the policy/trigger configured?"
          );
        }
        throw error;
      }

      toast.success("Business added", {
        description: "It will appear instantly on the home page.",
      });
      router.push("/");
      router.refresh();
    } catch (e: unknown) {
      const error = e instanceof Error ? e : new Error(String(e));
      toast.error("Could not add business", { description: error.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="rounded-3xl shadow-sm">
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-slate-100">
            <Building2 className="h-4 w-4 text-slate-700" />
          </div>
          <div>
            <CardTitle>Create listing</CardTitle>
            <p className="mt-1 text-xs text-slate-500">
              Name, category, and optional city.
            </p>
          </div>
        </div>
      </CardHeader>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <CardContent className="space-y-4">
          {/* Name */}
          <div className="grid gap-2">
            <Label htmlFor="name">Business name</Label>
            <Input
              id="name"
              placeholder="e.g., Uptown Coffee Roasters"
              {...register("name")}
              disabled={submitting}
            />
            {errors.name ? (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            ) : null}
          </div>

          {/* Category (shadcn Select) */}
          <div className="grid gap-2 w-full">
            <Label htmlFor="category">Category</Label>
            <Controller
              name="category"
              control={control}
              render={({ field }) => (
                <Select
                  disabled={submitting}
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <SelectTrigger
                    id="category"
                    className="rounded-xl w-full"
                    aria-invalid={!!errors.category}
                  >
                    <SelectValue placeholder="Choose a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.category ? (
              <p className="text-sm text-destructive">
                {errors.category.message}
              </p>
            ) : (
              <p className="text-xs text-slate-500">
                Pick the best fit (you can refine later).
              </p>
            )}
          </div>

          {/* City */}
          <div className="grid gap-2">
            <Label htmlFor="city">City (optional)</Label>
            <Input
              id="city"
              placeholder="e.g., Atlanta"
              {...register("city")}
              disabled={submitting}
            />
          </div>
        </CardContent>

        <CardFooter className="flex items-center justify-end gap-2 mt-4">
          <Button
            type="button"
            variant="outline"
            className="rounded-xl"
            onClick={() => history.back()}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="rounded-xl"
            disabled={submitting}
            aria-busy={submitting}
          >
            {submitting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            {submitting ? "Saving…" : "Save listing"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
