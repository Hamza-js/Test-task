import Link from "next/link";
import { serverClient } from "@/lib/supabase/server";
import { signOut } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { PencilIcon, PlusCircle } from "lucide-react";
import LogoutButton from "@/components/LogoutButton";

export default async function SiteHeader() {
  const supabase = serverClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <header className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <nav className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link
          href="/"
          className="text-lg font-semibold tracking-tight cursor-pointer"
          aria-label="Go Shop Black Home"
        >
          Go<span className="text-primary">Shop</span>Black
        </Link>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Link
                href="/add"
                title="Add your business"
                aria-label="Add your business"
              >
                <Button size="sm" className="rounded-xl cursor-pointer">
                  <PlusCircle className="mr-2 h-4 w-4" aria-hidden="true" />
                  Add business
                </Button>
              </Link>

              <Link
                href="/manage"
                title="Add your business"
                aria-label="Add your business"
              >
                <Button size="sm" className="rounded-xl cursor-pointer">
                  <PencilIcon className="mr-2 h-4 w-4" aria-hidden="true" />
                  Manage business
                </Button>
              </Link>

              <form action={signOut}>
                <LogoutButton />
              </form>
            </>
          ) : (
            <>
              <Link href="/auth/sign-in">
                <Button
                  size="sm"
                  variant="ghost"
                  className="rounded-xl cursor-pointer"
                >
                  Login
                </Button>
              </Link>
              <Link href="/auth/sign-up">
                <Button size="sm" className="rounded-xl cursor-pointer">
                  Register
                </Button>
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
