import { BrandLogo } from "@/components/BrandLogo";

export default function Loading() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#040c14] px-6 text-slate-100">
      <div className="flex flex-col items-center gap-4 text-center">
        <BrandLogo sizeClass="h-20 w-20" priorityLabel="SkillSwap AI" />
        <div className="space-y-1">
          <p className="text-xl font-bold tracking-tight text-white">
            SkillSwap <span className="text-indigo-400">AI</span>
          </p>
          <p className="text-sm text-slate-400">
            Learn. Share. Grow Together.
          </p>
        </div>
      </div>
    </div>
  );
}
