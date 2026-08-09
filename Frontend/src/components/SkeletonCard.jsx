export default function SkeletonCard({ count = 1, type = 'card' }) {
  const skeletons = Array(count).fill(0);

  if (type === 'dashboard') {
    return (
      <div className="space-y-8 animate-pulse p-4 sm:p-6 lg:p-8">
        <div className="h-48 bg-slate-200 dark:bg-slate-800 rounded-3xl w-full"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {skeletons.slice(0, 4).map((_, i) => (
            <div key={i} className="h-32 bg-slate-200 dark:bg-slate-800 rounded-2xl w-full"></div>
          ))}
        </div>
      </div>
    );
  }

  if (type === 'list') {
    return (
      <div className="space-y-4 animate-pulse">
        {skeletons.map((_, i) => (
          <div key={i} className="h-24 bg-slate-200 dark:bg-slate-800 rounded-lg w-full"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
      {skeletons.map((_, i) => (
        <div key={i} className="flex flex-col bg-slate-100 dark:bg-slate-900 rounded-2xl overflow-hidden shadow-sm">
          <div className="h-48 bg-slate-200 dark:bg-slate-800 w-full"></div>
          <div className="p-4 space-y-3">
            <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-3/4"></div>
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/2"></div>
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-5/6"></div>
            <div className="pt-4 flex justify-between">
              <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-1/3"></div>
              <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-1/4"></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
