const STORAGE_KEY = "holy-crush-login-welcome-dismissed";

export const shouldShowLoginWelcome = (): boolean => {
  if (typeof window === "undefined") return false;

  return localStorage.getItem(STORAGE_KEY) !== "1";
};

export const dismissLoginWelcomeForever = (): void => {
  if (typeof window === "undefined") return;

  localStorage.setItem(STORAGE_KEY, "1");
};
