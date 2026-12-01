"use client";

import {
  PANEL_BODY_TEXT_STYLE,
  PANEL_SECTION_TITLE_CLASS,
  PANEL_TITLE_STYLE,
  SETTINGS_LINK_BTN_CLASS,
} from "@/components/home-panel-styles";
import {GoldTitle} from "@/components/GoldTitle";
import {
  CREDITS_PAGE_TITLE,
  CREDITS_SECTIONS,
  CREDITS_STUDIO,
  pickCreditsLocale,
} from "@/language/credits-content";
import {useLanguage} from "@/language/LanguageProvider";
import {playClick} from "@/settings/click";
import {WoodPanel} from "./WoodPanel";

const CREDITS_GAME_TITLE = "HOLY CRUSH";

const CREDITS_LINK_BTN_CLASS = `${SETTINGS_LINK_BTN_CLASS} mt-1.5 !text-[clamp(0.7rem,2.4vw,0.82rem)] leading-snug`;

const CREDITS_SECTION_HEADING_CLASS =
  "mt-4 font-display text-[clamp(0.82rem,2.8vw,0.95rem)] font-bold uppercase tracking-wide text-[#ffd76a] first:mt-2";

const CREDITS_BODY_CLASS =
  "font-display text-[clamp(0.72rem,2.5vw,0.86rem)] font-bold leading-snug text-[#f7f0dc]";

type CreditsPanelProps = {
  onClose: () => void;
};

export function CreditsPanel({onClose}: CreditsPanelProps) {
  const {language} = useLanguage();

  const openUrl = (url: string) => {
    playClick();
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <WoodPanel
      alt=""
      className="fixed inset-0 z-[70]"
      contentAlign="start"
      contentClassName="inset-[8%] flex min-h-0 min-w-0 flex-col px-[5%] py-2"
      dismissible
      panelClassName="w-[min(92vw,30rem,calc(92dvh*863/1152))]"
      onClose={onClose}
    >
      <GoldTitle
        showRules={false}
        titleClassName={PANEL_SECTION_TITLE_CLASS}
        titleStyle={PANEL_TITLE_STYLE}
      >
        {CREDITS_GAME_TITLE}
      </GoldTitle>
      <p className="mt-1 text-center font-display text-[clamp(0.9rem,3vw,1.05rem)] font-bold text-[#fff8dc]">
        {pickCreditsLocale(CREDITS_PAGE_TITLE, language)}
      </p>
      <p className="mt-0.5 text-center font-display text-[clamp(0.85rem,2.8vw,0.98rem)] font-bold text-[#e7c27a]">
        {CREDITS_STUDIO}
      </p>

      <div className="mt-2 min-h-0 w-full flex-1 overflow-y-auto overscroll-contain pr-1">
        {CREDITS_SECTIONS.map((section) => (
          <section key={pickCreditsLocale(section.heading, "en")}>
            <h3 className={CREDITS_SECTION_HEADING_CLASS} style={PANEL_TITLE_STYLE}>
              {pickCreditsLocale(section.heading, language)}
            </h3>
            {section.paragraphs
              ? pickCreditsLocale(section.paragraphs, language).map((line) => (
                  <p key={line} className={`${CREDITS_BODY_CLASS} mt-2`} style={PANEL_BODY_TEXT_STYLE}>
                    {line}
                  </p>
                ))
              : null}
            {section.entries?.map((entry) => (
              <div key={entry.href ?? pickCreditsLocale(entry.text, "en")} className="mt-2.5">
                <p className={CREDITS_BODY_CLASS} style={PANEL_BODY_TEXT_STYLE}>
                  {pickCreditsLocale(entry.text, language)}
                </p>
                {entry.href ? (
                  <button className={CREDITS_LINK_BTN_CLASS} type="button" onClick={() => openUrl(entry.href!)}>
                    {entry.href}
                  </button>
                ) : null}
                {entry.extra ? (
                  <button
                    className={CREDITS_LINK_BTN_CLASS}
                    type="button"
                    onClick={() => openUrl(entry.extra!.href)}
                  >
                    {pickCreditsLocale(entry.extra.label, language)}
                  </button>
                ) : null}
              </div>
            ))}
            {section.links?.map((link) => (
              <div key={pickCreditsLocale(link.label, "en")} className="mt-2.5">
                <button
                  className={CREDITS_LINK_BTN_CLASS}
                  type="button"
                  onClick={() => openUrl(pickCreditsLocale(link.href, language))}
                >
                  {pickCreditsLocale(link.label, language)}
                </button>
              </div>
            ))}
          </section>
        ))}
      </div>
    </WoodPanel>
  );
}