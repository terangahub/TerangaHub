import Link from "next/link";
import type { Category } from "@/lib/types";

const CATEGORIES: Record<Category, { label: string; emoji: string; gradient: string; img: string }> = {
  restaurants: {
    label: "Restaurants",
    emoji: "🍽️",
    gradient: "from-orange-500/80 to-red-600/80",
    img: "https://picsum.photos/seed/cat-rest/600/400",
  },
  hotels: {
    label: "Hôtels",
    emoji: "🏨",
    gradient: "from-blue-500/80 to-indigo-600/80",
    img: "https://picsum.photos/seed/cat-hotel/600/400",
  },
  activities: {
    label: "Activités",
    emoji: "🎨",
    gradient: "from-purple-500/80 to-pink-600/80",
    img: "https://picsum.photos/seed/cat-act/600/400",
  },
};

interface Props {
  category: Category;
}

export default function CategoryTile({ category }: Props) {
  const { label, emoji, gradient, img } = CATEGORIES[category];

  return (
    <Link
      href={`/${category}`}
      className="relative overflow-hidden rounded-2xl aspect-[3/2] block group flex-shrink-0"
      style={{ minWidth: 160 }}
    >
      <img
        src={img}
        alt={label}
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
      />
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} group-hover:opacity-90 transition-opacity`} />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
        <span className="text-3xl" role="img" aria-label={label}>{emoji}</span>
        <span className="text-white font-bold text-sm tracking-wide drop-shadow">{label}</span>
      </div>
    </Link>
  );
}
