"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { browserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { toast } from "sonner";
import AuthShell from "@/components/AuthShell";
import { Loader2 } from "lucide-react";

export default function SignInClient() {
  const supabase = browserClient();
  const router = useRouter();
  const sp = useSearchParams();
  const next = sp.get("next") ?? "/";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loadingEmail, setLoadingEmail] = useState(false);
  const [loadingGoogle, setLoadingGoogle] = useState(false);

  async function onEmailPassword() {
    try {
      setLoadingEmail(true);
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        const msg = (error.message || "").toLowerCase();
        if (msg.includes("confirm")) {
          router.push(
            `/auth/verify-email?email=${encodeURIComponent(
              email
            )}&next=${encodeURIComponent(next)}`
          );
          return;
        }
        return toast.error(error.message);
      }
      router.push(next);
      router.refresh();
    } finally {
      setLoadingEmail(false);
    }
  }

  async function onGoogle() {
    try {
      setLoadingGoogle(true);
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${
            window.location.origin
          }/auth/callback?next=${encodeURIComponent(next)}`,
        },
      });
      if (error) toast.error(error.message);
    } finally {
      // keep spinner until redirect
    }
  }

  const disabled = loadingEmail || loadingGoogle;

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to continue">
      <Card className="rounded-3xl shadow-sm">
        <CardHeader>
          <CardTitle>Sign in</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={disabled}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={disabled}
            />
          </div>
          <Button
            className="w-full cursor-pointer"
            onClick={onEmailPassword}
            disabled={disabled}
            aria-busy={loadingEmail}
          >
            {loadingEmail ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            {loadingEmail ? "Signing in…" : "Sign in"}
          </Button>
          <div className="text-center text-sm text-muted-foreground">or</div>
          <Button
            variant="outline"
            className="w-full cursor-pointer"
            onClick={onGoogle}
            disabled={disabled}
            aria-busy={loadingGoogle}
          >
            {loadingGoogle ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            {loadingGoogle ? "Redirecting…" : "Continue with Google"}
          </Button>
        </CardContent>
        <CardFooter className="text-sm">
          Don&apos;t have an account?&nbsp;
          <a
            className="underline cursor-pointer text-primary"
            href={`/auth/sign-up?next=${encodeURIComponent(next)}`}
          >
            Register
          </a>
        </CardFooter>
      </Card>
    </AuthShell>
  );
}
