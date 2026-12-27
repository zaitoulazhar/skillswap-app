"use client";

export function BrandLogo({
  sizeClass = "h-10 w-10",
  priorityLabel = "SkillSwap Logo",
}: {
  sizeClass?: string;
  priorityLabel?: string;
}) {
  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-[#071421] ${sizeClass}`}
    >
      <img
        src="/skillswap-logo.jpg?v=3"
        alt={priorityLabel}
        className="h-full w-full object-cover object-center"
      />
    </div>
  );
}
