"use client";

import { Button } from "@/components/ui/button";
import { Loader2, LogOut } from "lucide-react";
import { useFormStatus } from "react-dom";

export default function LogoutButton() {
  const { pending } = useFormStatus();

  return (
    <Button
      size="sm"
      variant="outline"
      className="rounded-xl cursor-pointer"
      type="submit"
      disabled={pending}
      aria-busy={pending}
    >
      {pending ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <LogOut className="mr-2 h-4 w-4" />
      )}
      {pending ? "Logging out…" : "Logout"}
    </Button>
  );
}
