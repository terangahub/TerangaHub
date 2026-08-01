import Link from "next/link";
import Image from "next/image";
import { UtensilsCrossed, Hotel, Palette } from "lucide-react";
import type { Category } from "@/lib/types";

const CATEGORIES: Record<Category, { label: string; icon: typeof UtensilsCrossed; img: string }> = {
  restaurants: {
    label: "Restaurants",
    icon: UtensilsCrossed,
    img: "https://picsum.photos/seed/cat-rest/600/400",
  },
  hotels: {
    label: "Hôtels",
    icon: Hotel,
    img: "https://picsum.photos/seed/cat-hotel/600/400",
  },
  activities: {
    label: "Activités",
    icon: Palette,
    img: "https://picsum.photos/seed/cat-act/600/400",
  },
};

interface Props {
  category: Category;
}

export default function CategoryTile({ category }: Props) {
  const { label, icon: Icon, img } = CATEGORIES[category];

  return (
    <Link
      href={`/${category}`}
      className="relative overflow-hidden rounded-2xl aspect-[3/2] block group flex-shrink-0"
      style={{ minWidth: 160 }}
    >
      <Image
        src={img}
        alt={label}
        fill
        sizes="220px"
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div
        className="absolute inset-0 transition-opacity group-hover:opacity-90"
        style={{ background: "linear-gradient(160deg, color-mix(in srgb, var(--c-accent) 78%, transparent) 0%, color-mix(in srgb, var(--c-text) 65%, transparent) 100%)" }}
      />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
        <Icon size={28} color="white" strokeWidth={1.75} aria-hidden />
        <span className="text-white font-bold text-sm tracking-wide drop-shadow">{label}</span>
      </div>
    </Link>
  );
}
