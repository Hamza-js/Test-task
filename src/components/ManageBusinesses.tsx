// components/ManageBusinesses.tsx
"use client";

import { useMemo, useState } from "react";
import { browserClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { Loader2, Pencil, Trash2, PlusCircle } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

type Biz = {
  id: string;
  name: string;
  category: string | null;
  city: string | null;
  owner: string;
  created_at: string;
};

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

const bizSchema = z.object({
  name: z.string().min(2, "Business name is too short"),
  category: z.string().min(2, "Please choose a category"),
  city: z.string().optional().nullable(),
});
type BizForm = z.infer<typeof bizSchema>;

export default function ManageBusinesses({
  initialItems,
}: {
  initialItems: Biz[];
}) {
  const supabase = browserClient();
  const [items, setItems] = useState<Biz[]>(initialItems);
  const [addOpen, setAddOpen] = useState(false);
  const [editOpenId, setEditOpenId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | "add" | null>(null); // track which row is busy or "add"

  // --------- Add form state ---------
  const addForm = useForm<BizForm>({
    resolver: zodResolver(bizSchema),
    defaultValues: { name: "", category: "", city: "" },
  });

  async function onAdd(values: BizForm) {
    try {
      setBusy("add");
      const payload = {
        name: values.name.trim(),
        category: values.category.trim(),
        city: values.city?.trim() || null,
      };
      const { data, error } = await supabase
        .from("businesses")
        .insert([payload])
        .select("id,name,category,city,owner,created_at")
        .single();

      if (error) {
        const msg = error.message?.toLowerCase?.() || "";
        if (msg.includes("rls")) {
          throw new Error("Write blocked by RLS. Are you signed in?");
        }
        throw error;
      }

      setItems((prev) => [data as Biz, ...prev]);
      toast.success("Business added");
      setAddOpen(false);
      addForm.reset({ name: "", category: "", city: "" });
    } catch (e: unknown) {
      const error = e instanceof Error ? e : new Error(String(e));
      toast.error("Could not ...", { description: error.message });
    } finally {
      setBusy(null);
    }
  }

  // --------- Edit form (per row) ---------
  function EditDialog({ biz }: { biz: Biz }) {
    const form = useForm<BizForm>({
      resolver: zodResolver(bizSchema),
      defaultValues: {
        name: biz.name ?? "",
        category: biz.category ?? "",
        city: biz.city ?? "",
      },
      values: undefined, // RHF uses defaultValues; dialog remount keeps state fresh
    });

    const pending = busy === biz.id;

    async function onSubmit(values: BizForm) {
      try {
        setBusy(biz.id);
        const { data, error } = await supabase
          .from("businesses")
          .update({
            name: values.name.trim(),
            category: values.category.trim(),
            city: values.city?.trim() || null,
          })
          .eq("id", biz.id)
          .select("id,name,category,city,owner,created_at")
          .single();

        if (error) {
          const msg = error.message?.toLowerCase?.() || "";
          if (msg.includes("permission") || msg.includes("rls")) {
            throw new Error(
              "Update blocked by RLS. You can only modify your own listings."
            );
          }
          throw error;
        }

        setItems((prev) =>
          prev.map((b) => (b.id === biz.id ? (data as Biz) : b))
        );
        toast.success("Business updated");
        setEditOpenId(null);
      } catch (e: unknown) {
        const error = e instanceof Error ? e : new Error(String(e));
        toast.error("Could not ...", { description: error.message });
      } finally {
        setBusy(null);
      }
    }

    return (
      <Dialog
        open={editOpenId === biz.id}
        onOpenChange={(open) => setEditOpenId(open ? biz.id : null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit business</DialogTitle>
            <DialogDescription>
              Update details and save your changes.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4"
            noValidate
          >
            <div className="grid gap-2">
              <Label htmlFor={`name-${biz.id}`}>Business name</Label>
              <Input
                id={`name-${biz.id}`}
                disabled={pending}
                {...form.register("name")}
              />
              {form.formState.errors.name && (
                <p className="text-sm text-red-600">
                  {form.formState.errors.name.message}
                </p>
              )}
            </div>

            <div className="grid gap-2 w-full">
              <Label htmlFor={`category-${biz.id}`}>Category</Label>
              <Controller
                control={form.control}
                name="category"
                render={({ field }) => (
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value ?? ""}
                    disabled={pending}
                  >
                    <SelectTrigger
                      id={`category-${biz.id}`}
                      className="rounded-xl w-full"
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
              {form.formState.errors.category && (
                <p className="text-sm text-red-600">
                  {form.formState.errors.category.message}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor={`city-${biz.id}`}>City (optional)</Label>
              <Input
                id={`city-${biz.id}`}
                disabled={pending}
                {...form.register("city")}
              />
            </div>

            <DialogFooter className="mt-2 flex items-center gap-2">
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-xl"
                  disabled={pending}
                >
                  Cancel
                </Button>
              </DialogClose>
              <Button
                type="submit"
                className="rounded-xl"
                disabled={pending}
                aria-busy={pending}
              >
                {pending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                {pending ? "Saving…" : "Save changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    );
  }

  // --------- Delete confirm (per row) ---------
  async function onDelete(id: string) {
    try {
      setBusy(id);
      const { error } = await supabase.from("businesses").delete().eq("id", id);
      if (error) {
        const msg = error.message?.toLowerCase?.() || "";
        if (msg.includes("permission") || msg.includes("rls")) {
          throw new Error(
            "Delete blocked by RLS. You can only remove your own listings."
          );
        }
        throw error;
      }
      setItems((prev) => prev.filter((b) => b.id !== id));
      toast.success("Business deleted");
    } catch (e: unknown) {
      const error = e instanceof Error ? e : new Error(String(e));
      toast.error("Could not ...", { description: error.message });
    } finally {
      setBusy(null);
      setDeleteId(null);
    }
  }

  const empty = useMemo(() => items.length === 0, [items]);

  return (
    <div className="rounded-2xl border bg-white p-4">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-medium">Your listings</h2>

        {/* Add dialog trigger */}
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-xl">
              <PlusCircle className="mr-2 h-4 w-4" />
              Add business
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create a new business</DialogTitle>
              <DialogDescription>
                Fill in the details and save to publish.
              </DialogDescription>
            </DialogHeader>

            <form
              onSubmit={addForm.handleSubmit(onAdd)}
              className="space-y-4"
              noValidate
            >
              <div className="grid gap-2">
                <Label htmlFor="add-name">Business name</Label>
                <Input
                  id="add-name"
                  disabled={busy === "add"}
                  {...addForm.register("name")}
                />
                {addForm.formState.errors.name && (
                  <p className="text-sm text-destructive">
                    {addForm.formState.errors.name.message}
                  </p>
                )}
              </div>

              <div className="grid gap-2 w-full">
                <Label htmlFor="add-category">Category</Label>
                <Controller
                  name="category"
                  control={addForm.control}
                  render={({ field }) => (
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value ?? ""}
                      disabled={busy === "add"}
                    >
                      <SelectTrigger
                        id="add-category"
                        className="rounded-xl w-full"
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
                {addForm.formState.errors.category && (
                  <p className="text-sm text-destructive">
                    {addForm.formState.errors.category.message}
                  </p>
                )}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="add-city">City (optional)</Label>
                <Input
                  id="add-city"
                  disabled={busy === "add"}
                  {...addForm.register("city")}
                />
              </div>

              <DialogFooter className="mt-2 flex items-center gap-2">
                <DialogClose asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className="rounded-xl"
                    disabled={busy === "add"}
                  >
                    Cancel
                  </Button>
                </DialogClose>
                <Button
                  type="submit"
                  className="rounded-xl"
                  disabled={busy === "add"}
                  aria-busy={busy === "add"}
                >
                  {busy === "add" ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  {busy === "add" ? "Saving…" : "Save"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {empty ? (
        <div className="rounded-xl border border-dashed p-8 text-center text-slate-600">
          You don’t have any listings yet. Click{" "}
          <span className="font-medium">Add business</span> to create one.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>City</TableHead>
                <TableHead className="w-[180px] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((biz) => {
                const pending = busy === biz.id;
                return (
                  <TableRow key={biz.id}>
                    <TableCell className="font-medium">{biz.name}</TableCell>
                    <TableCell>
                      {biz.category ? (
                        <Badge className="rounded-xl">{biz.category}</Badge>
                      ) : (
                        <span className="text-slate-500">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {biz.city ?? <span className="text-slate-500">—</span>}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-xl"
                          onClick={() => setEditOpenId(biz.id)}
                          disabled={pending}
                        >
                          <Pencil className="mr-2 h-4 w-4" />
                          Edit
                        </Button>

                        {/* Delete confirm */}
                        <AlertDialog
                          open={deleteId === biz.id}
                          onOpenChange={(open) =>
                            setDeleteId(open ? biz.id : null)
                          }
                        >
                          <Button
                            size="sm"
                            variant="destructive"
                            className="rounded-xl"
                            onClick={() => setDeleteId(biz.id)}
                            disabled={pending}
                          >
                            {pending ? (
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="mr-2 h-4 w-4" />
                            )}
                            {pending ? "Deleting…" : "Delete"}
                          </Button>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>
                                Delete “{biz.name}”?
                              </AlertDialogTitle>
                              <AlertDialogDescription>
                                This action cannot be undone. The listing will
                                be removed permanently.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel className="rounded-xl">
                                Cancel
                              </AlertDialogCancel>
                              <AlertDialogAction
                                className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                onClick={() => onDelete(biz.id)}
                              >
                                Confirm delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>

                        {/* Edit dialog instance for this row */}
                        <EditDialog biz={biz} />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
