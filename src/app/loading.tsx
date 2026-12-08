import React from 'react';

export default function HomeLoading() {
  return (
    <div className="space-y-6" aria-busy="true">
      <div className="h-32 animate-pulse rounded-xl border border-slate-200 bg-white" />
      <div className="h-20 animate-pulse rounded-xl border border-slate-200 bg-white" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-48 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
          />
        ))}
      </div>
    </div>
  );
}
