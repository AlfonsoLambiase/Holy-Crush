import type {CSSProperties} from "react";

export const PANEL_TITLE_FILL_COLOR = "#ffd76a";
export const PANEL_TITLE_OUTLINE_COLOR = "#2a160ce8";
/** Contorno ondine titolo: un filo più chiaro del testo. */
export const PANEL_TITLE_RULE_OUTLINE_COLOR = "#4a3828cc";

export const PANEL_TEXT_GLOW =
  "0 0 8px rgba(255,236,170,0.55), 0 2px 2px rgba(0,0,0,0.45)";

export const PANEL_OUTLINE: CSSProperties = {
  WebkitTextStroke: `2px ${PANEL_TITLE_OUTLINE_COLOR}`,
  paintOrder: "stroke fill",
};

export const PANEL_TITLE_STYLE: CSSProperties = {
  color: PANEL_TITLE_FILL_COLOR,
  textShadow: PANEL_TEXT_GLOW,
  ...PANEL_OUTLINE,
};

export const PANEL_CREAM_TEXT_COLOR = "#fff8dc";

export const PANEL_CREAM_TEXT_STYLE: CSSProperties = {
  color: PANEL_CREAM_TEXT_COLOR,
  textShadow: PANEL_TEXT_GLOW,
  ...PANEL_OUTLINE,
};

/** Marrone del contorno testo corpo login / share. */
export const PANEL_BODY_BROWN_COLOR = "#140a05";
export const PANEL_BODY_CREAM_COLOR = "#f7f0dc";
export const PANEL_BODY_FILL_COLOR = PANEL_BODY_CREAM_COLOR;
/** Bordo icone share / pulsanti secondari. */
export const PANEL_ACCENT_BORDER_COLOR = "#a67c22";
export const PANEL_BODY_OUTLINE_COLOR = PANEL_BODY_BROWN_COLOR;

export const PANEL_BODY_OUTLINE: CSSProperties = {
  WebkitTextStroke: `2px ${PANEL_BODY_OUTLINE_COLOR}`,
  paintOrder: "stroke fill",
};

/** Testo corpo popup login / share: crema con contorno marrone. */
export const PANEL_BODY_TEXT_STYLE: CSSProperties = {
  color: PANEL_BODY_FILL_COLOR,
  textShadow: PANEL_TEXT_GLOW,
  ...PANEL_BODY_OUTLINE,
};

export const PANEL_ACCESS_BODY_CLASS =
  "text-center font-display text-[clamp(1.05rem,3.5vw,1.25rem)] font-bold leading-snug text-[#f7f0dc]";

export const PANEL_ACCESS_ACCOUNT_LINE_CLASS =
  "w-full text-center font-display text-[clamp(1.08rem,4.1vw,1.3rem)] font-bold leading-snug text-[#f7f0dc]";

export const PANEL_SHARE_BODY_CLASS =
  "text-center font-display text-[clamp(1.12rem,3.85vw,1.52rem)] font-bold leading-snug text-[#f7f0dc] sm:text-[1.3rem]";

export const PANEL_SECTION_TITLE_CLASS =
  "font-display text-xl font-bold text-[#ffd76a] max-[380px]:text-lg sm:text-2xl md:text-3xl";

export const PANEL_STATUS_CLASS =
  "text-center font-display text-[clamp(0.95rem,3.2vw,1.15rem)] font-bold leading-snug text-[#f7f0dc]";

/** Feedback tap come PNG home / carte testamento. */
export const PANEL_BTN_PRESS_CLASS =
  "touch-manipulation transition-transform duration-100 ease-out active:translate-y-1 active:scale-[0.97]";

export const SETTINGS_LINK_BTN_CLASS =
  "mt-2 w-full max-w-sm shrink-0 rounded-lg border border-[#a67c22] bg-[#3d2614] px-3 py-2.5 font-display text-[clamp(0.85rem,3vw,1rem)] font-bold text-[#fff8dc] shadow-[0_0_8px_rgba(255,214,120,0.25)] transition-opacity disabled:opacity-50";
