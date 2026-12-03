"use client";

import React, { useMemo } from "react";
import figlet from "figlet";
import ansiShadow from "figlet/importable-fonts/ANSI Shadow.js";
import { PORTFOLIO_DATA } from "@/data/portfolio";

figlet.parseFont("ANSI Shadow", ansiShadow);

const CW = 6;
const CH = 11;

function figletToSvgElements(
  text: string,
  offsetX: number,
  fill: string,
  shadowStroke: string
) {
  const lines = figlet
    .textSync(text, { font: "ANSI Shadow" })
    .split("\n")
    .filter((l) => l.trim().length > 0);

  const rects: { x: number; y: number; w: number; h: number }[] = [];
  const paths: string[] = [];

  lines.forEach((line, rIdx) => {
    const y = rIdx * CH;
    const cy = y + CH / 2;
    let c = 0;

    while (c < line.length) {
      const ch = line[c];
      if (ch === "█") {
        let end = c;
        while (end + 1 < line.length && line[end + 1] === "█") end++;
        rects.push({
          x: offsetX + c * CW,
          y,
          w: (end - c + 1) * CW,
          h: CH,
        });
        c = end + 1;
        continue;
      }

      const x = offsetX + c * CW;
      const cx = x + CW / 2;
      switch (ch) {
        case "═":
          paths.push(`M${x},${cy}H${x + CW}`);
          break;
        case "║":
          paths.push(`M${cx},${y}V${y + CH}`);
          break;
        case "╔":
          paths.push(`M${cx},${y + CH}V${cy}H${x + CW}`);
          break;
        case "╗":
          paths.push(`M${x},${cy}H${cx}V${y + CH}`);
          break;
        case "╚":
          paths.push(`M${cx},${y}V${cy}H${x + CW}`);
          break;
        case "╝":
          paths.push(`M${x},${cy}H${cx}V${y}`);
          break;
      }
      c++;
    }
  });

  const maxCols = Math.max(...lines.map((l) => l.length), 0);
  const width = maxCols * CW;
  const height = lines.length * CH;

  return {
    width,
    height,
    element: (
      <g>
        {paths.length > 0 && (
          <path
            d={paths.join(" ")}
            fill="none"
            stroke={shadowStroke}
            strokeWidth="1.5"
            strokeLinecap="square"
          />
        )}
        {rects.map((r, i) => (
          <rect
            key={i}
            x={r.x}
            y={r.y}
            width={r.w}
            height={r.h}
            fill={fill}
          />
        ))}
      </g>
    ),
  };
}

export function PixelBanner() {
  const svgData = useMemo(() => {
    const aryan = figletToSvgElements("ARYANS", 0, "#007aff", "#fdfcfc");
    const gap = 24;
    const portfolio = figletToSvgElements(
      "PORTFOLIO",
      aryan.width + gap,
      "#fdfcfc",
      "#646262"
    );
    return {
      totalWidth: aryan.width + gap + portfolio.width,
      totalHeight: Math.max(aryan.height, portfolio.height),
      aryanEl: aryan.element,
      portfolioEl: portfolio.element,
    };
  }, []);

  return (
    <div className="flex w-full flex-col items-center text-center">
      {/* Figlet-driven Crisp SVG Wordmark */}
      <svg
        viewBox={`0 0 ${svgData.totalWidth} ${svgData.totalHeight}`}
        className="h-auto w-full max-w-[860px]"
        role="img"
        aria-label="ARYANS PORTFOLIO"
        shapeRendering="crispEdges"
      >
        {svgData.aryanEl}
        {svgData.portfolioEl}
      </svg>

      {/* Quick-links row directly below wordmark */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs sm:text-sm">
        <span className="text-[#fdfcfc]">quick-links :</span>
        {PORTFOLIO_DATA.quickLinks.map((link) => (
          <a
            key={link.label}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#9a9898] underline decoration-[#646262] underline-offset-4 transition-colors hover:text-[#fdfcfc] hover:decoration-[#fdfcfc]"
          >
            {link.label}
          </a>
        ))}
      </div>
    </div>
  );
}
