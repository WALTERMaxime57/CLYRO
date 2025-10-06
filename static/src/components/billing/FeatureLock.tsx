"use client";
export default function FeatureLock({ enabled, cta="/pricing", children }:{enabled:boolean; cta?:string; children:React.ReactNode}) {
  if (enabled) return <>{children}</>;
  return (
    <div className="relative">
      <div className="pointer-events-none opacity-40">{children}</div>
      <a href={cta} className="absolute inset-0 grid place-items-center">
        <span className="rounded-full bg-blue-600 text-white px-4 py-2 text-sm shadow hover:bg-blue-700">
          Débloquer avec PRO
        </span>
      </a>
    </div>
  );
}
