import Image from "next/image";
import { PropsWithChildren } from "react";

export default function AuthPageShell({ children }: PropsWithChildren) {
  return (
    <main className="relative flex min-h-screen items-center justify-center p-5">
      <div className="pointer-events-none fixed inset-0 -z-10">
        <Image
          src="http://localhost:9000/kiga/assets/login-bg-poster.png"
          alt=""
          unoptimized
          fill
          className="object-cover"
        />
      </div>
      {children}
    </main>
  );
}
