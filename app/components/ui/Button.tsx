import { ReactNode } from "react";

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  icon?: ReactNode;
  className?: string;
  disabled?: boolean;
}

const variantClasses = {
  primary:
    "bg-green-500 text-black hover:bg-green-400 shadow-lg shadow-green-500/50",
  secondary: "bg-gray-800 hover:bg-gray-700 text-white border border-green-500",
  outline:
    "bg-transparent border-2 border-green-500 text-green-500 hover:bg-green-500/10 hover:border-green-400",
  ghost: "text-white hover:text-green-500",
};

const sizeClasses = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-3 text-base",
  lg: "px-8 py-4 text-lg",
};

export default function Button({
  children,
  onClick,
  variant = "primary",
  size = "md",
  fullWidth = false,
  icon,
  className = "",
  disabled = false,
}: ButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${fullWidth ? "w-full" : ""}
        rounded-xl font-semibold transition transform hover:scale-105
        flex items-center justify-center space-x-2 cursor-pointer
        disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
        ${className}
      `}
    >
      {icon && <span>{icon}</span>}
      <span>{children}</span>
    </button>
  );
}
