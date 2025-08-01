import type { PropsWithChildren } from "react";

export const Card = ({
  className,
  children,
}: PropsWithChildren<{ className?: string }>) => {
  return (
    <div className="bg-white rounded-xl p-6 shadow-2xl shadow-gray-200/50 h-[600px] flex flex-col w-[450px]">
      <div className="p-6 border-black border-6 rounded-lg text-black flex-1">
        <div className={className}>{children}</div>
      </div>
    </div>
  );
};
