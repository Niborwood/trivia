import type { ButtonHTMLAttributes, PropsWithChildren } from "react";
import { twMerge } from "tailwind-merge";

type ButtonVariant = "light" | "dark";

export const Button = ({
  children,
  variant = "light",
  rounded = false,
  ...props
}: PropsWithChildren<
  ButtonHTMLAttributes<HTMLButtonElement> & {
    className?: string;
    variant?: ButtonVariant;
    rounded?: boolean;
  }
>) => {
  const variantClass =
    variant === "light" ? "bg-white text-black" : "bg-black text-white";
  const { className, ...rest } = props;

  return (
    <button
      className={twMerge(
        "p-2 cursor-pointer transition-all duration-300",
        rounded ? "rounded-full hover:rotate-6" : "rounded-md hover:-rotate-1",
        variantClass,
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
};
