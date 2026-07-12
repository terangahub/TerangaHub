export default function SkeletonCard({ wide = false }: { wide?: boolean }) {
  return (
    <div className="overflow-hidden" style={{ borderRadius: "var(--r-lg)", background: "var(--c-surface)", boxShadow: "var(--s-sm)" }}>
      <div className="skeleton" style={{ aspectRatio: wide ? "16/7" : "4/3" }} />
      <div className="p-4 space-y-2.5">
        <div className="flex gap-1.5">
          <div className="skeleton h-3 w-14" />
          <div className="skeleton h-3 w-10" />
        </div>
        <div className="skeleton h-4 w-4/5" />
        <div className="skeleton h-3 w-1/2" />
        <div className="skeleton h-3 w-1/3" />
      </div>
    </div>
  );
}
