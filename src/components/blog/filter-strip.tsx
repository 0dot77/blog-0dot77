"use client";

import type { ReactNode } from "react";

export function FilterStrip({ children }: { children: ReactNode }) {
  return (
    <nav
      className="bf-filters"
      aria-label="Post filters"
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
