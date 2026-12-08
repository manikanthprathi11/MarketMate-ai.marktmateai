export function SkeletonLoader({
  rows = 3,
  variant = 'cards',
}: {
  rows?: number;
  variant?: 'cards' | 'hero' | 'table';
}) {
  if (variant === 'hero') {
    return (
      <div className="space-y-6 animate-pulse" aria-label="Loading workspace">
        <div className="h-56 rounded-[1.75rem] bg-[#161620] border border-white/[0.08]" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-28 rounded-3xl bg-[#121218] border border-white/[0.08]"
            />
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'table') {
    return (
      <div className="bento-card p-6 space-y-3 animate-pulse" aria-label="Loading records">
        <div className="h-4 w-48 rounded bg-white/10" />
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-11 rounded-xl bg-white/[0.04]" />
        ))}
      </div>
    );
  }

  return (
    <div
      className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse"
      aria-label="Loading content"
    >
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-40 rounded-3xl bg-[#121218] border border-white/[0.08] p-5 space-y-3"
        >
          <div className="h-4 w-1/2 rounded bg-white/10" />
          <div className="h-3 w-3/4 rounded bg-white/[0.06]" />
          <div className="h-3 w-2/3 rounded bg-white/[0.05]" />
        </div>
      ))}
    </div>
  );
}
