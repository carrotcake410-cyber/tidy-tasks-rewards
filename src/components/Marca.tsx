import logo from "@/assets/logo.png";
import { cn } from "@/lib/utils";

export function Marca({
  className,
  size = 44,
  eager = false,
}: {
  className?: string;
  size?: number;
  eager?: boolean;
}) {
  return (
    <img
      src={logo}
      alt="Superlimpi.app"
      width={size}
      height={size}
      loading={eager ? "eager" : "lazy"}
      className={cn("object-contain", className)}
      style={{ width: size, height: size }}
    />
  );
}
