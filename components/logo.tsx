import Image from "next/image";
import logo from "@/public/logo.png";
import logoMark from "@/public/logo-mark.png";

type LogoProps = {
  /** Set the height here; the width follows the logo's proportions. */
  className: string;
  /** Show only the symbol, without the company name. */
  markOnly?: boolean;
};

export function Logo({ className, markOnly = false }: LogoProps) {
  return (
    <Image
      src={markOnly ? logoMark : logo}
      alt="Crystal"
      sizes="500px" // About 3x the displayed width, so it stays sharp when zoomed.
      loading="eager"
      className={`w-auto ${className}`}
    />
  );
}
