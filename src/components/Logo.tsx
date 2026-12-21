import Image from "next/image";
import mark from "../../public/brand/marex-mark-light.png";
import word from "../../public/brand/marex-wordmark-light.png";
import markDark from "../../public/brand/marex-mark.png";
import wordDark from "../../public/brand/marex-wordmark.png";

// MAREX logo: the M-and-ship mark plus the wordmark. `light` is for navy backgrounds.
export function Logo({ light = true, className = "" }: { light?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Image src={light ? mark : markDark} alt="" priority className="h-10 w-auto sm:h-11" sizes="80px" />
      <Image src={light ? word : wordDark} alt="MAREX" priority className="h-[18px] w-auto sm:h-5" sizes="160px" />
    </span>
  );
}
