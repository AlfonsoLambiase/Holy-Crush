"use client";

import {
  PANEL_ACCESS_BODY_CLASS,
  PANEL_BODY_TEXT_STYLE,
  PANEL_BTN_PRESS_CLASS,
} from "@/components/home-panel-styles";
import {useLanguage} from "@/language/LanguageProvider";
import type {useGoogleAuth} from "@/settings/google-auth";

export type GoogleAuth = ReturnType<typeof useGoogleAuth>;

const GOOGLE_BUTTON_CLASS = `flex min-h-11 w-full items-center justify-center gap-2 self-stretch rounded border border-[#747775] bg-white px-3 py-2 text-[clamp(0.7rem,3.4vw,0.875rem)] font-medium leading-tight text-[#1f1f1f] shadow-sm ${PANEL_BTN_PRESS_CLASS} disabled:opacity-60`;

const GOOGLE_BUTTON_FONT = {fontFamily: "Roboto, Arial, sans-serif"} as const;

function GoogleMark() {
  return (
    <svg aria-hidden className="h-[18px] w-[18px] shrink-0" viewBox="0 0 48 48">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.7-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 16 19 12 24 12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 16.3 4 9.6 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 10-2 13.6-5.2l-6.3-5.3C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-1.1 3.2-3.5 5.7-6.7 7.1l6.3 5.3C37.4 38.3 44 33 44 24c0-1.3-.1-2.7-.4-3.5z"
      />
    </svg>
  );
}

export function GoogleSignInButton({busy, onClick}: {busy: boolean; onClick: () => void}) {
  const {t} = useLanguage();

  return (
    <button
      aria-busy={busy}
      className={GOOGLE_BUTTON_CLASS}
      disabled={busy}
      style={GOOGLE_BUTTON_FONT}
      type="button"
      onClick={onClick}
    >
      <GoogleMark />
      <span className="min-w-0 text-center leading-tight" style={GOOGLE_BUTTON_FONT}>
        {t("googleSignIn")}
      </span>
    </button>
  );
}

/** Messaggi di stato dell'accesso Google (in corso / annullato / errore). */
export function GoogleAuthStatus({auth}: {auth: GoogleAuth}) {
  const {t} = useLanguage();

  if (!auth.native) return null;

  if (auth.phase === "signing-in") {
    return (
      <p className={PANEL_ACCESS_BODY_CLASS} style={PANEL_BODY_TEXT_STYLE}>
        {t("googleSigningIn")}
      </p>
    );
  }

  if (auth.notice === "cancelled") {
    return (
      <p className={PANEL_ACCESS_BODY_CLASS} style={PANEL_BODY_TEXT_STYLE}>
        {t("googleSignInCancelled")}
      </p>
    );
  }

  if (auth.notice === "failed" || auth.notice === "developer") {
    return (
      <p
        className={`${PANEL_ACCESS_BODY_CLASS} text-[#ffb4a2]`}
        role="alert"
        style={{...PANEL_BODY_TEXT_STYLE, color: "#ffb4a2"}}
      >
        {t(auth.notice === "developer" ? "googleSignInDeveloper" : "googleSignInFailed")}
      </p>
    );
  }

  return null;
}
