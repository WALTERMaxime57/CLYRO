"use client";

import { useMemo } from "react";

export default function NotifyBell({ count = 0, onClick }: { count?: number; onClick?: () => void }) {
  const badge = useMemo(() => Math.min(count, 9), [count]);
  return (
    <button
      onClick={onClick}
      className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border bg-white hover:bg-gray-50"
      title="Notifications"
    >
      <span aria-hidden>🔔</span>
      {badge > 0 && (
        <span className="absolute -right-1 -top-1 rounded-full bg-rose-600 px-1.5 text-[10px] font-semibold text-white">
          {badge}
        </span>
      )}
    </button>
  );
}