import { Suspense } from "react";
import SignUpClient from "./SignUpClient";

export default function Page() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-sm p-4">Loading…</div>}>
      <SignUpClient />
    </Suspense>
  );
}
