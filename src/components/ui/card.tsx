import type { PropsWithChildren } from "react";

export const Card = ({
  className,
  children,
}: PropsWithChildren<{ className?: string }>) => {
  return (
    <div className="bg-white rounded-lg p-4 shadow-sm shadow-gray-200 h-[600px] flex flex-col w-[450px]">
      <div className="p-4 border-black border-4 rounded-md text-black flex-1">
        <div className={className}>{children}</div>
      </div>
    </div>
  );
};
