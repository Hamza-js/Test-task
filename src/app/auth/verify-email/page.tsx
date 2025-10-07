import { Suspense } from "react";
import VerifyEmailClient from "./VerifyEmailClient";

export default function Page() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-sm p-4">Loading…</div>}>
      <VerifyEmailClient />
    </Suspense>
  );
}
