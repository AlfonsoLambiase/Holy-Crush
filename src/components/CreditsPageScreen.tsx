"use client";

import {useRouter} from "next/navigation";

import {
  PANEL_BTN_PRESS_CLASS,
  PANEL_CREAM_TEXT_STYLE,
  PANEL_SECTION_TITLE_CLASS,
  PANEL_TITLE_STYLE,
  SETTINGS_LINK_BTN_CLASS,
} from "@/components/home-panel-styles";
import {GoldTitle} from "@/components/GoldTitle";
import {CreditsContent} from "@/components/CreditsContent";
import {CREDITS_PAGE_TITLE, CREDITS_STUDIO, pickCreditsLocale} from "@/language/credits-content";
import {useLanguage} from "@/language/LanguageProvider";
import {playClick} from "@/settings/click";

export function CreditsPageScreen() {
  const router = useRouter();
  const {language, t} = useLanguage();

  const goHome = () => {
    playClick();
    router.push("/");
  };

  return (
    <main className="box-border w-full max-w-[100vw] min-h-dvh overflow-x-hidden bg-[url('/images/ui_home/background.png')] bg-cover bg-center bg-no-repeat">
      <div className="box-border flex min-h-dvh w-full min-w-0 max-w-full flex-col bg-black/30">
        <div
          className="mx-auto flex min-h-dvh w-full min-w-0 max-w-[40rem] flex-1 flex-col px-[max(clamp(0.75rem,4vw,1.5rem),env(safe-area-inset-left),env(safe-area-inset-right))] pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(clamp(0.85rem,3.5vh,1.75rem),env(safe-area-inset-top))]"
        >
          <header className="mb-3 box-border flex w-full min-w-0 max-w-full shrink-0 flex-col items-center sm:mb-4">
            <GoldTitle titleClassName={PANEL_SECTION_TITLE_CLASS} titleStyle={PANEL_TITLE_STYLE}>
              {pickCreditsLocale(CREDITS_PAGE_TITLE, language)}
            </GoldTitle>
            <p
              className="mt-1 text-center font-display text-[clamp(0.92rem,3vw,1.08rem)] font-bold leading-snug sm:mt-1.5"
              style={PANEL_CREAM_TEXT_STYLE}
            >
              {CREDITS_STUDIO}
            </p>
          </header>

          <CreditsContent />

          <footer className="mt-6 flex w-full min-w-0 max-w-full shrink-0 justify-center pb-1 pt-2">
            <button
              className={`${SETTINGS_LINK_BTN_CLASS} ${PANEL_BTN_PRESS_CLASS} !mt-0 !w-auto max-w-full whitespace-nowrap px-4`}
              type="button"
              onClick={goHome}
            >
              {t("creditsBackHome")}
            </button>
          </footer>
        </div>
      </div>
    </main>
  );
}