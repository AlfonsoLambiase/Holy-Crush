import type {CSSProperties} from "react";

import {
  PANEL_TITLE_FILL_COLOR,
  PANEL_TITLE_RULE_OUTLINE_COLOR,
} from "@/components/home-panel-styles";

const WAVE_PATH = "M0 5 Q 25 1 50 5 T 100 5";
const WAVE_INNER_STROKE = 1.5;

function parseWebkitTextStroke(stroke: CSSProperties["WebkitTextStroke"]) {
  if (typeof stroke !== "string") return null;

  const match = /^([\d.]+)px\s+(.+)$/.exec(stroke.trim());

  if (!match) return null;

  return {width: Number.parseFloat(match[1]), color: match[2]};
}

function resolveTitleRuleColors(titleStyle?: CSSProperties) {
  const parsed = parseWebkitTextStroke(titleStyle?.WebkitTextStroke);
  const fillColor =
    typeof titleStyle?.color === "string" ? titleStyle.color : PANEL_TITLE_FILL_COLOR;
  const outlineColor = PANEL_TITLE_RULE_OUTLINE_COLOR;
  const outlineWidth = parsed?.width ?? 2;

  return {fillColor, outlineColor, outlineWidth};
}

function GoldTitleWaveRule({
  mirror,
  fillColor,
  outlineColor,
  outlineWidth,
}: {
  mirror?: boolean;
  fillColor: string;
  outlineColor: string;
  outlineWidth: number;
}) {
  const outerStroke = WAVE_INNER_STROKE + outlineWidth * 1.05;
  const pathProps = {
    d: WAVE_PATH,
    fill: "none",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    vectorEffect: "non-scaling-stroke" as const,
  };

  return (
    <svg
      aria-hidden
      className={`h-[9px] min-w-4 flex-1 ${mirror ? "-scale-x-100" : ""}`}
      preserveAspectRatio="none"
      viewBox="0 0 100 10"
    >
      <path {...pathProps} stroke={outlineColor} strokeWidth={outerStroke} />
      <path {...pathProps} stroke={fillColor} strokeWidth={WAVE_INNER_STROKE} />
    </svg>
  );
}

export function GoldTitle({
  children,
  className = "",
  titleClassName,
  titleStyle,
  showRules = true,
}: {
  children: React.ReactNode;
  className?: string;
  titleClassName: string;
  titleStyle?: React.CSSProperties;
  /** Linee dorate ai lati (es. disattivate nei popup stretti). */
  showRules?: boolean;
}) {
  const ruleColors = resolveTitleRuleColors(titleStyle);

  const title = (
    <p className={`text-center ${titleClassName}`} style={titleStyle}>
      {children}
    </p>
  );

  if (!showRules) {
    return (
      <div className={`w-full min-w-0 ${className}`}>
        <p
          className={`w-full min-w-0 text-balance break-words text-center ${titleClassName}`}
          style={titleStyle}
        >
          {children}
        </p>
      </div>
    );
  }

  return (
    <div className={`flex w-full items-center gap-2 ${className}`}>
      <GoldTitleWaveRule {...ruleColors} />
      <span className="shrink-0">{title}</span>
      <GoldTitleWaveRule mirror {...ruleColors} />
    </div>
  );
}