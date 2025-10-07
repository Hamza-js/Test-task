"use client";

import BrandLogo from "@/components/BrandLogo";

export default function AuthShell({
  subtitle,
  children,
}: {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="relative bg-gradient-to-b from-white via-slate-50 to-slate-100">
      <div className="mx-auto max-w-6xl px-4">
        <div className="grid min-h-[calc(100svh-3.5rem)] place-items-center py-8">
          <div className="w-full max-w-sm">
            <div className="mb-6 flex flex-col items-center text-center">
              <BrandLogo size="lg" align="center" />
              {subtitle ? (
                <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
              ) : null}
            </div>
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
