import Link from "next/link";
import { cn } from "@/lib/utils";

export default function BrandLogo({
  href = "/",
  size = "md",
  align = "left",
  className,
}: {
  href?: string;
  size?: "sm" | "md" | "lg";
  align?: "left" | "center";
  className?: string;
}) {
  const sizeMap = { sm: "text-base", md: "text-lg", lg: "text-2xl" };
  return (
    <Link
      href={href}
      className={cn(
        "font-semibold tracking-tight",
        sizeMap[size],
        align === "center" ? "text-center" : "",
        className
      )}
      aria-label="Go Shop Black Home"
    >
      Go<span className="text-primary">Shop</span>Black
    </Link>
  );
}
