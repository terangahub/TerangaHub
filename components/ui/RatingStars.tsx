"use client";
import { Star } from "lucide-react";

interface Props { rating: number; size?: "sm" | "md" | "lg"; showValue?: boolean; reviewCount?: number; }

export default function RatingStars({ rating, size = "md", showValue = false, reviewCount }: Props) {
  const px = { sm: 11, md: 14, lg: 18 }[size];
  return (
    <span className="inline-flex items-center gap-1">
      <span className="inline-flex items-center gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => {
          const filled = i < Math.floor(rating) || (i === Math.floor(rating) && rating % 1 >= 0.5);
          return (
            <Star key={i} size={px} fill={filled ? "var(--c-star)" : "none"} style={{ color: filled ? "var(--c-star)" : "var(--c-line-2)" }} />
          );
        })}
      </span>
      {showValue && <span className="font-semibold" style={{ fontSize: size === "sm" ? "0.75rem" : size === "lg" ? "1rem" : "0.875rem", color: "var(--c-text-2)" }}>{rating.toFixed(1)}</span>}
      {reviewCount !== undefined && <span style={{ fontSize: "0.75rem", color: "var(--c-text-4)" }}>({reviewCount})</span>}
    </span>
  );
}
