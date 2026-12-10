import React from 'react';

export function ShimmerCard() {
  return (
    <div className="bg-white border border-[#e4e1da] rounded-2xl min-h-[160px] p-6 flex flex-col justify-between overflow-hidden relative">
      <div className="flex justify-between items-start">
        <div className="space-y-2">
          <div className="h-5 w-28 bg-[#f3f1ec] rounded animate-pulse" />
          <div className="h-4 w-20 bg-[#f3f1ec] rounded animate-pulse" />
        </div>
        <div className="h-8 w-8 bg-[#f3f1ec] rounded-lg animate-pulse" />
      </div>
      <div className="flex justify-between items-end">
        <div className="space-y-2">
          <div className="h-7 w-32 bg-[#f3f1ec] rounded animate-pulse" />
          <div className="h-4 w-20 bg-[#f3f1ec] rounded animate-pulse" />
        </div>
        <div className="h-10 w-24 bg-[#f3f1ec] rounded animate-pulse" />
      </div>
    </div>
  );
}

export function ShimmerRow() {
  return (
    <div className="bg-white border border-[#e4e1da] rounded-xl min-h-[60px] p-4 flex items-center justify-between">
      <div className="space-y-1.5">
        <div className="h-4 w-24 bg-[#f3f1ec] rounded animate-pulse" />
        <div className="h-3 w-16 bg-[#f3f1ec] rounded animate-pulse" />
      </div>
      <div className="flex gap-3">
        <div className="h-7 w-16 bg-[#f3f1ec] rounded animate-pulse" />
        <div className="h-7 w-12 bg-[#f3f1ec] rounded animate-pulse" />
      </div>
    </div>
  );
}

export function ShimmerText({ width = 'w-full' }: { width?: string }) {
  return <div className={`h-4 ${width} bg-[#f3f1ec] rounded animate-pulse`} />;
}
