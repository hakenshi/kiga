import { BatteryFull } from "lucide-react";
import Image from "next/image";
import type { PropsWithChildren } from "react";

export default function Phone({ children }: PropsWithChildren) {
  return (
    <div className="relative h-120 w-58 shrink-0">
      <Image
        src="https://fz8cec3tm5.ufs.sh/f/aWPpToBkLNeISxKNLOs0wgIkOUAGscyd2VMB7ozrhL4lW5YQ"
        alt=""
        unoptimized
        width={960}
        height={1980}
        className="absolute -top-[13.4px] -left-[7.7px] h-[510.4px] w-[247.5px] max-w-none"
      />
      <div className="absolute top-2 left-2 h-[467.5px] w-54 overflow-hidden rounded-[31.5px] bg-background">
        {children}
        <span className="absolute top-3 left-5 text-[11px] font-semibold">16:46</span>
        <span className="absolute top-1.5 left-1/2 size-3.75 -translate-x-1/2 rounded-full bg-black" />
        <BatteryFull className="absolute top-3 right-5 size-4" />
      </div>
    </div>
  );
}
