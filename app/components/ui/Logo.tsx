import Image from "next/image";

interface LogoProps {
  onClick?: () => void;
  size?: "sm" | "md" | "lg";
}

const sizeClasses = {
  sm: {
    image: { width: 80, height: 80 },
    text: "text-lg",
  },
  md: {
    image: { width: 100, height: 100 },
    text: "text-xl",
  },
  lg: {
    image: { width: 100, height: 100 },
    text: "text-2xl",
  },
};

export default function Logo({ onClick, size = "md" }: LogoProps) {
  const classes = sizeClasses[size];

  return (
    <div
      className={`flex items-center space-x-2 ${onClick ? "cursor-pointer" : ""}`}
      onClick={onClick}
    >
      <Image
        src="/logo.png"
        alt="Sema Veículos Logo"
        width={classes.image.width}
        height={classes.image.height}
        className={`object-contain`}
      />

      <span className={`font-bold ${classes.text}`}>Sema Veículos</span>
    </div>
  );
}
