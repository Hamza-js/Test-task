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

export default function SignUpClient() {
  const supabase = browserClient();
  const router = useRouter();
  const sp = useSearchParams();
  const next = sp.get("next") ?? "/";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loadingCreate, setLoadingCreate] = useState(false);
  const [loadingGoogle, setLoadingGoogle] = useState(false);

  async function onSignUp() {
    try {
      setLoadingCreate(true);
      const redirect = `${
        window.location.origin
      }/auth/callback?next=${encodeURIComponent(next)}`;
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: redirect },
      });
      if (error) return toast.error(error.message);
      router.push(
        `/auth/verify-email?email=${encodeURIComponent(
          email
        )}&next=${encodeURIComponent(next)}`
      );
    } finally {
      setLoadingCreate(false);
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
    }
  }

  const disabled = loadingCreate || loadingGoogle;

  return (
    <AuthShell
      title="Create your account"
      subtitle="Confirm your email to finish sign-up"
    >
      <Card className="rounded-3xl shadow-sm">
        <CardHeader>
          <CardTitle>Register</CardTitle>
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
            onClick={onSignUp}
            disabled={disabled}
            aria-busy={loadingCreate}
          >
            {loadingCreate ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            {loadingCreate ? "Creating account…" : "Create account"}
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
          Already have an account?&nbsp;
          <a
            className="underline cursor-pointer text-primary"
            href={`/auth/sign-in?next=${encodeURIComponent(next)}`}
          >
            Sign in
          </a>
        </CardFooter>
      </Card>
    </AuthShell>
  );
}
