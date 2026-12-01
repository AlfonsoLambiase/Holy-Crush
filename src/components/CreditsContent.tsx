"use client";

import {GoldTitle} from "@/components/GoldTitle";
import {
  PANEL_BODY_TEXT_STYLE,
  PANEL_BTN_PRESS_CLASS,
  PANEL_SECTION_TITLE_CLASS,
  PANEL_TITLE_STYLE,
  SETTINGS_LINK_BTN_CLASS,
} from "@/components/home-panel-styles";
import {CREDITS_SECTIONS, pickCreditsLocale} from "@/language/credits-content";
import {useLanguage} from "@/language/LanguageProvider";
import {playClick} from "@/settings/click";

const CREDITS_LINK_BTN_CLASS = `${SETTINGS_LINK_BTN_CLASS} ${PANEL_BTN_PRESS_CLASS} mt-1.5 box-border !w-full !min-w-0 !max-w-full !shrink overflow-hidden !text-[clamp(0.7rem,2.4vw,0.82rem)] leading-snug`;

const CREDITS_LINK_SCROLL_CLASS =
  "block w-full min-w-0 max-w-full overflow-x-auto overscroll-x-contain text-left [scrollbar-width:thin] [&::-webkit-scrollbar]:h-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#a67c22]/80";

function CreditsLinkButton({label, onClick}: {label: string; onClick: () => void}) {
  return (
    <button className={CREDITS_LINK_BTN_CLASS} type="button" onClick={onClick}>
      <span className={CREDITS_LINK_SCROLL_CLASS}>
        <span className="inline-block whitespace-nowrap pr-0.5">{label}</span>
      </span>
    </button>
  );
}

/** Stesso oro/contorno dei titoli popup (Accesso, Condividi), scala ridotta. */
const CREDITS_SECTION_TITLE_CLASS = `${PANEL_SECTION_TITLE_CLASS} !text-[clamp(0.96rem,3.2vw,1.14rem)] uppercase tracking-wide max-[380px]:!text-[0.92rem] sm:!text-[1.12rem] md:!text-[1.12rem]`;

const CREDITS_BODY_CLASS =
  "font-display text-[clamp(0.72rem,2.5vw,0.86rem)] font-bold leading-snug text-[#f7f0dc]";

export function CreditsContent() {
  const {language} = useLanguage();

  const openUrl = (url: string) => {
    playClick();
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="box-border w-full min-w-0 max-w-full pb-[clamp(1rem,4vh,2.5rem)]">
      {CREDITS_SECTIONS.map((section, index) => (
          <section
            key={pickCreditsLocale(section.heading, "en")}
            className={`min-w-0 max-w-full ${index === 0 ? "mt-[clamp(1rem,3.5vh,1.5rem)]" : "mt-[clamp(1.35rem,4.5vh,2.15rem)]"}`}
          >
            <GoldTitle
              showRules={false}
              titleClassName={`${CREDITS_SECTION_TITLE_CLASS} text-balance break-words`}
              titleStyle={PANEL_TITLE_STYLE}
            >
              {pickCreditsLocale(section.heading, language)}
            </GoldTitle>
            {section.paragraphs
              ? pickCreditsLocale(section.paragraphs, language).map((line) => (
                  <p
                    key={line}
                    className={`${CREDITS_BODY_CLASS} mt-2 break-words`}
                    style={PANEL_BODY_TEXT_STYLE}
                  >
                    {line}
                  </p>
                ))
              : null}
            {section.entries?.map((entry) => (
              <div key={entry.href ?? pickCreditsLocale(entry.text, "en")} className="mt-2.5 min-w-0 max-w-full">
                <p className={`${CREDITS_BODY_CLASS} break-words`} style={PANEL_BODY_TEXT_STYLE}>
                  {pickCreditsLocale(entry.text, language)}
                </p>
                {entry.href ? (
                  <CreditsLinkButton label={entry.href} onClick={() => openUrl(entry.href!)} />
                ) : null}
                {entry.extra ? (
                  <CreditsLinkButton
                    label={pickCreditsLocale(entry.extra.label, language)}
                    onClick={() => openUrl(entry.extra!.href)}
                  />
                ) : null}
              </div>
            ))}
            {section.links?.map((link) => (
              <div key={pickCreditsLocale(link.label, "en")} className="mt-2.5 min-w-0 max-w-full">
                <CreditsLinkButton
                  label={pickCreditsLocale(link.label, language)}
                  onClick={() => openUrl(pickCreditsLocale(link.href, language))}
                />
              </div>
            ))}
          </section>
        ))}
    </div>
  );
}