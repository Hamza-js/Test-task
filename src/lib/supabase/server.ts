import { cookies } from "next/headers";
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";

export function serverClient() {
  return createServerComponentClient({ cookies });
}
