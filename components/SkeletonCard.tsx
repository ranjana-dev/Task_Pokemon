export default function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-2xl border p-3">
      <div className="flex items-center gap-3">
        <div className="h-12 w-12 rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="flex-1">
          <div className="mb-2 h-4 w-40 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-3 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
        </div>
      </div>
    </div>
  );
}
