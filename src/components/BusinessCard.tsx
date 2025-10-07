// components/BusinessCard.tsx
"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building2, MapPin, Clock3 } from "lucide-react";

export default function BusinessCard({
  biz,
}: {
  biz: {
    id: string;
    name: string;
    category: string | null;
    city: string | null;
    created_at: string;
  };
}) {
  const created = new Date(biz.created_at);
  const time = new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(created);

  return (
    <Card className="group relative overflow-hidden rounded-3xl border-slate-200 bg-white transition hover:shadow-lg">
      <div className="pointer-events-none absolute inset-0 opacity-0 transition group-hover:opacity-100">
        <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-indigo-100" />
      </div>
      <CardHeader className="space-y-2">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-slate-100">
            <Building2 className="h-4 w-4 text-slate-700" />
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-lg font-semibold">{biz.name}</h3>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              {biz.category ? (
                <Badge className="rounded-xl">{biz.category}</Badge>
              ) : (
                <Badge variant="outline" className="rounded-xl">
                  Uncategorized
                </Badge>
              )}
              {biz.city ? (
                <span className="inline-flex items-center gap-1 text-sm text-slate-600">
                  <MapPin className="h-4 w-4" />
                  {biz.city}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex items-center justify-between text-sm text-slate-600">
        <span className="inline-flex items-center gap-1">
          <Clock3 className="h-4 w-4" />
          Added {time}
        </span>
      </CardContent>
    </Card>
  );
}
