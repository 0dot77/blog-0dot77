import type { ReactNode } from "react";
import { Band } from "@/components/medium/band";
import { Portfolio } from "@/components/medium/portfolio";

export default function BlogLayout({ children }: { children: ReactNode }) {
  return (
    <Portfolio blog>
      <Band thin />
      {children}
    </Portfolio>
  );
}
