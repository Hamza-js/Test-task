"use client";

import { useSearchParams } from "next/navigation";
import { browserClient } from "@/lib/supabase/client";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MailCheck, RefreshCw, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import AuthShell from "@/components/AuthShell";

export default function VerifyEmailClient() {
  const sp = useSearchParams();
  const supabase = browserClient();
  const email = sp.get("email") ?? "";
  const next = sp.get("next") ?? "/";
  const [loadingResend, setLoadingResend] = useState(false);

  async function onResend() {
    try {
      setLoadingResend(true);
      const redirect = `${
        window.location.origin
      }/auth/callback?next=${encodeURIComponent(next)}`;
      const { error } = await supabase.auth.resend({
        type: "signup",
        email,
        options: { emailRedirectTo: redirect },
      });
      if (error) throw error;
      toast.success("Confirmation email re-sent", {
        description: `Sent to ${email}`,
      });
    } catch (e: unknown) {
      const err = e instanceof Error ? e : new Error(String(e));
      toast.error("Failed to resend confirmation", {
        description: err.message,
      });
    } finally {
      setLoadingResend(false);
    }
  }

  return (
    <AuthShell
      title="Check your inbox"
      subtitle="Click the link to verify, then you'll be signed in automatically"
    >
      <Card className="rounded-3xl shadow-sm">
        <CardHeader className="text-center">
          <MailCheck className="mx-auto h-10 w-10 text-indigo-700" />
          <CardTitle>Verify your email</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-center text-slate-600">
          <p>
            We sent a confirmation to{" "}
            <span className="font-medium text-slate-900">{email}</span>.
          </p>
          <p className="text-xs">Didn’t get it? Resend below.</p>
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          <Button
            onClick={onResend}
            disabled={loadingResend}
            aria-busy={loadingResend}
            className="w-full"
          >
            {loadingResend ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="mr-2 h-4 w-4" />
            )}
            {loadingResend ? "Resending…" : "Resend confirmation email"}
          </Button>
          <a
            className="text-center text-sm underline"
            href="https://mail.google.com/"
            target="_blank"
            rel="noreferrer"
          >
            Open Gmail
          </a>
        </CardFooter>
      </Card>
    </AuthShell>
  );
}
