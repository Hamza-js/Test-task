// components/HomeHero.tsx
"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Sparkles, PlusCircle } from "lucide-react";
import Link from "next/link";

export default function HomeHero() {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-100 via-transparent to-transparent" />
      <div className="mx-auto max-w-6xl px-4 pt-10 pb-6 sm:pt-14 sm:pb-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="flex items-center gap-2 text-sm text-indigo-700"
        >
          <Sparkles className="h-4 w-4" />
          <span>Go Shop Black — web demo with Supabase Realtime</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05, duration: 0.5 }}
          className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl"
        >
          Discover & support{" "}
          <span className="text-indigo-700">Black-owned</span> businesses
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="mt-3 max-w-2xl text-slate-600"
        >
          Browse the marketplace in real-time. New listings appear instantly —
          no refresh needed.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.45 }}
          className="mt-5 flex flex-wrap gap-3"
        >
          <Link href="/add">
            <Button className="rounded-2xl">
              <PlusCircle className="mr-2 h-4 w-4" />
              Add your business
            </Button>
          </Link>
          <Link href="#list">
            <Button variant="outline" className="rounded-2xl">
              Explore listings
            </Button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
