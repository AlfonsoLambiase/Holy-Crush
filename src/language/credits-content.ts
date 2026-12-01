import type {Language} from "./texts";

const L = (it: string, en: string, es: string, fr: string): Record<Language, string> => ({
  it,
  en,
  es,
  fr,
});

const LP = (it: string[], en: string[], es: string[], fr: string[]): Record<Language, string[]> => ({
  it,
  en,
  es,
  fr,
});

export type CreditsEntry = {
  text: Record<Language, string>;
  href?: string;
  extra?: {label: Record<Language, string>; href: string};
};

export type CreditsSection = {
  heading: Record<Language, string>;
  paragraphs?: Record<Language, string[]>;
  entries?: CreditsEntry[];
  links?: Array<{label: Record<Language, string>; href: Record<Language, string>}>;
};

export const CREDITS_PAGE_TITLE = L(
  "Crediti e licenze",
  "Credits & Licenses",
  "Créditos y licencias",
  "Crédits et licences",
);

export const CREDITS_STUDIO = "Orbita Games";

const GOOGLE_TERMS: Record<Language, string> = {
  it: "https://policies.google.com/terms?hl=it",
  en: "https://policies.google.com/terms?hl=en",
  es: "https://policies.google.com/terms?hl=es",
  fr: "https://policies.google.com/terms?hl=fr",
};

const CC_BY_4: Record<Language, string> = {
  it: "https://creativecommons.org/licenses/by/4.0/deed.it",
  en: "https://creativecommons.org/licenses/by/4.0/",
  es: "https://creativecommons.org/licenses/by/4.0/deed.es",
  fr: "https://creativecommons.org/licenses/by/4.0/deed.fr",
};

const CC0: Record<Language, string> = {
  it: "https://creativecommons.org/publicdomain/zero/1.0/deed.it",
  en: "https://creativecommons.org/publicdomain/zero/1.0/",
  es: "https://creativecommons.org/publicdomain/zero/1.0/deed.es",
  fr: "https://creativecommons.org/publicdomain/zero/1.0/deed.fr",
};

export const CREDITS_SECTIONS: CreditsSection[] = [
  {
    heading: L("GRAFICA", "ARTWORK", "GRÁFICA", "GRAPHIQUES"),
    paragraphs: LP(
      [
        "Alcuni elementi grafici del gioco e dei materiali promozionali sono stati creati con l'aiuto di Google Gemini.",
      ],
      [
        "Some artwork used in the game and its promotional materials was created with the help of Google Gemini.",
      ],
      [
        "Algunos elementos gráficos del juego y de los materiales promocionales se crearon con la ayuda de Google Gemini.",
      ],
      [
        "Certains éléments graphiques du jeu et des supports promotionnels ont été créés avec l'aide de Google Gemini.",
      ],
    ),
    links: [
      {
        label: L(
          "Termini di servizio di Google",
          "Google Terms of Service",
          "Términos de servicio de Google",
          "Conditions d'utilisation de Google",
        ),
        href: GOOGLE_TERMS,
      },
    ],
  },
  {
    heading: L("EFFETTI SONORI", "SOUND EFFECTS", "EFECTOS SONOROS", "EFFETS SONORES"),
    entries: [
      {
        text: L(
          "«Sword_Fire01.wav» — SonoFxAudio · CC BY 4.0",
          "«Sword_Fire01.wav» — SonoFxAudio · CC BY 4.0",
          "«Sword_Fire01.wav» — SonoFxAudio · CC BY 4.0",
          "«Sword_Fire01.wav» — SonoFxAudio · CC BY 4.0",
        ),
        href: "https://freesound.org/people/SonoFxAudio/sounds/649361/",
      },
      {
        text: L(
          "«book open» — benjii1 · CC BY 4.0",
          "«book open» — benjii1 · CC BY 4.0",
          "«book open» — benjii1 · CC BY 4.0",
          "«book open» — benjii1 · CC BY 4.0",
        ),
        href: "https://freesound.org/people/benjii1/sounds/833349/",
      },
    ],
  },
  {
    heading: L("MUSICA", "MUSIC", "MÚSICA", "MUSIQUE"),
    entries: [
      {
        text: L(
          "«Quiet moments.wav» — Accorman · CC BY 4.0",
          "«Quiet moments.wav» — Accorman · CC BY 4.0",
          "«Quiet moments.wav» — Accorman · CC BY 4.0",
          "«Quiet moments.wav» — Accorman · CC BY 4.0",
        ),
        href: "https://freesound.org/s/577071/",
      },
      {
        text: L(
          "«Fountain of Life» — SunixMuz · CC BY 4.0",
          "«Fountain of Life» — SunixMuz · CC BY 4.0",
          "«Fountain of Life» — SunixMuz · CC BY 4.0",
          "«Fountain of Life» — SunixMuz · CC BY 4.0",
        ),
        href: "https://freesound.org/people/SunixMuz/sounds/767845/",
        extra: {
          label: L(
            "Canale dell'autore",
            "Artist's channel",
            "Canal del autor",
            "Chaîne de l'auteur",
          ),
          href: "https://www.youtube.com/@SunixMuz",
        },
      },
      {
        text: L(
          "«angels_choir 80bpm» — fonoskop · CC BY 4.0",
          "«angels_choir 80bpm» — fonoskop · CC BY 4.0",
          "«angels_choir 80bpm» — fonoskop · CC BY 4.0",
          "«angels_choir 80bpm» — fonoskop · CC BY 4.0",
        ),
        href: "https://freesound.org/people/fonoskop/sounds/859144/",
      },
      {
        text: L(
          "Misterbates - War around us · CC0 1.0",
          "Misterbates - War around us · CC0 1.0",
          "Misterbates - War around us · CC0 1.0",
          "Misterbates - War around us · CC0 1.0",
        ),
        href: "https://freesound.org/people/MusicByMisterbates/sounds/608811/",
      },
    ],
  },
  {
    heading: L("LICENZE AUDIO", "AUDIO LICENSES", "LICENCIAS DE AUDIO", "LICENCES AUDIO"),
    links: [
      {
        label: L(
          "Creative Commons Attribuzione 4.0 Internazionale (CC BY 4.0)",
          "Creative Commons Attribution 4.0 International (CC BY 4.0)",
          "Creative Commons Atribución 4.0 Internacional (CC BY 4.0)",
          "Creative Commons Attribution 4.0 International (CC BY 4.0)",
        ),
        href: CC_BY_4,
      },
      {
        label: L("CC0 1.0 Universale", "CC0 1.0 Universal", "CC0 1.0 Universal", "CC0 1.0 Universel"),
        href: CC0,
      },
    ],
  },
];

export const pickCreditsLocale = <T extends Record<Language, unknown>>(
  block: T,
  language: Language,
): T[Language] => (block[language] ?? block.it) as T[Language];