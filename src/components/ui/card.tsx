import type { PropsWithChildren } from "react";
import { cn } from "@/lib/utils";

export const Card = ({
  className,
  children,
  noShadow = false,
}: PropsWithChildren<{ className?: string; noShadow?: boolean }>) => {
  return (
    <div
      className={cn(
        "bg-white rounded-xl p-6 shadow-2xl shadow-red-500/70 max-h-[600px] flex flex-col max-w-[450px] mx-auto",
        noShadow && "shadow-none",
      )}
    >
      <div className="p-6 border-black border-6 rounded-lg text-black flex-1">
        <div className={className}>{children}</div>
      </div>
    </div>
  );
};
