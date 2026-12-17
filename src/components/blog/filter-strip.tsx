"use client";

import type { ReactNode } from "react";

export function FilterStrip({ children }: { children: ReactNode }) {
  return (
    <nav
      className="bf-filters"
      aria-label="기록 필터"
      onFocus={({ target }) => {
        if (target.matches(":focus-visible")) {
          target.scrollIntoView({ block: "nearest", inline: "nearest" });
        }
      }}
    >
      {children}
    </nav>
  );
}
