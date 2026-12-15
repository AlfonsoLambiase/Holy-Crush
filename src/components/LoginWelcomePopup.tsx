"use client";

import {useEffect, useState} from "react";

import {GoldTitle} from "@/components/GoldTitle";
import {GoogleAuthStatus, GoogleSignInButton} from "@/components/GoogleSignIn";
import {
  PANEL_ACCESS_BODY_CLASS,
  PANEL_BODY_TEXT_STYLE,
  PANEL_BTN_PRESS_CLASS,
  PANEL_SECTION_TITLE_CLASS,
  PANEL_TITLE_STYLE,
  SETTINGS_LINK_BTN_CLASS,
} from "@/components/home-panel-styles";
import {WoodPanel} from "@/components/WoodPanel";
import {useLanguage} from "@/language/LanguageProvider";
import {playClick} from "@/settings/click";
import {useGoogleAuth} from "@/settings/google-auth";
import {dismissLoginWelcomeForever, shouldShowLoginWelcome} from "@/settings/login-welcome";

type WelcomeState = "pending" | "show" | "done";

/** Una sola volta per avvio dell'app (resetta al riavvio del processo). */
let welcomeHandled = false;

const DONT_SHOW_CLASS =
  "flex cursor-pointer items-center justify-center gap-2 font-display text-[clamp(0.7rem,2.5vw,0.85rem)] font-bold text-[#f7f0dc]";

/**
 * Popup di login mostrata a ogni avvio (anche su web; se non loggato).
 * Si chiude con "Continua come ospite", toccando fuori o ad accesso riuscito.
 * Se "Non mostrare più" è spuntata, alla chiusura la popup si disattiva per sempre.
 */
export function LoginWelcomePopup({enabled}: {enabled: boolean}) {
  const {t} = useLanguage();
  const auth = useGoogleAuth();
  const [state, setState] = useState<WelcomeState>(
    welcomeHandled || !shouldShowLoginWelcome() ? "done" : "pending",
  );
  const [dontShowAgain, setDontShowAgain] = useState(false);

  if (state === "pending" && enabled && auth.ready) {
    setState(auth.user ? "done" : "show");
  } else if (state === "show" && auth.user) {
    setState("done");
  }

  useEffect(() => {
    if (state !== "pending") welcomeHandled = true;

    if (state === "done" && dontShowAgain) dismissLoginWelcomeForever();
  }, [state, dontShowAgain]);

  if (state !== "show") return null;

  return (
    <WoodPanel alt={t("access")} className="absolute inset-0 z-[25]" onClose={() => setState("done")}>
      <div className="flex w-full max-w-sm flex-col items-center gap-3 sm:gap-4">
        <GoldTitle titleClassName={PANEL_SECTION_TITLE_CLASS} titleStyle={PANEL_TITLE_STYLE}>
          {t("access")}
        </GoldTitle>
        <p className={PANEL_ACCESS_BODY_CLASS} style={PANEL_BODY_TEXT_STYLE}>
          {t("googleSignInSaveProgress")}
        </p>
        <GoogleSignInButton
          busy={auth.phase !== "idle"}
          onClick={() => {
            playClick();
            auth.signIn();
          }}
        />
        <GoogleAuthStatus auth={auth} />
        <button
          className={`${SETTINGS_LINK_BTN_CLASS} ${PANEL_BTN_PRESS_CLASS} !mt-0 max-w-none`}
          type="button"
          onClick={() => {
            playClick();
            setState("done");
          }}
        >
          {t("continueAsGuest")}
        </button>
        <label className={`${DONT_SHOW_CLASS} mt-2`} style={PANEL_BODY_TEXT_STYLE}>
          <input
            className="h-4 w-4 accent-[#a67c22]"
            checked={dontShowAgain}
            type="checkbox"
            onChange={(event) => {
              playClick();
              setDontShowAgain(event.target.checked);
            }}
          />
          <span>{t("loginWelcomeDontShowAgain")}</span>
        </label>
      </div>
    </WoodPanel>
  );
}
