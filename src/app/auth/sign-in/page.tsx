import { Suspense } from "react";
import SignInClient from "./SignInClient";

export default function Page() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-sm p-4">Loading…</div>}>
      <SignInClient />
    </Suspense>
  );
}
