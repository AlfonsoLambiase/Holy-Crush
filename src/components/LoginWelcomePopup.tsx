"use client";

import {useEffect, useState} from "react";

import {GoogleAuthStatus, GoogleSignInButton} from "@/components/GoogleSignIn";
import {PANEL_ACCESS_BODY_CLASS, PANEL_BODY_TEXT_STYLE} from "@/components/home-panel-styles";
import {WoodPanel} from "@/components/WoodPanel";
import {useLanguage} from "@/language/LanguageProvider";
import {playClick} from "@/settings/click";
import {useGoogleAuth} from "@/settings/google-auth";

type WelcomeState = "pending" | "show" | "done";

/** Una sola volta per avvio dell'app (resetta al riavvio del processo). */
let welcomeHandled = false;

/**
 * Popup di login mostrata a ogni avvio (solo Android nativo, solo se non loggato).
 * Si chiude con "Continua come ospite", toccando fuori o ad accesso riuscito.
 */
export function LoginWelcomePopup({enabled}: {enabled: boolean}) {
  const {t} = useLanguage();
  const auth = useGoogleAuth();
  const [state, setState] = useState<WelcomeState>(welcomeHandled ? "done" : "pending");

  if (state === "pending" && enabled && auth.ready) {
    setState(auth.native && !auth.user ? "show" : "done");
  } else if (state === "show" && auth.user) {
    setState("done");
  }

  useEffect(() => {
    if (state !== "pending") welcomeHandled = true;
  }, [state]);

  if (state !== "show") return null;

  return (
    <WoodPanel
      alt={t("access")}
      className="absolute inset-0 z-[25]"
      onClose={() => setState("done")}
    >
      <div className="flex w-full max-w-sm flex-col items-center gap-3 sm:gap-4">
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
          className={`${PANEL_ACCESS_BODY_CLASS} touch-manipulation px-2 py-1 underline underline-offset-4 active:opacity-70`}
          style={PANEL_BODY_TEXT_STYLE}
          type="button"
          onClick={() => {
            playClick();
            setState("done");
          }}
        >
          {t("continueAsGuest")}
        </button>
      </div>
    </WoodPanel>
  );
}
