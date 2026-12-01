import {CreditsPageScreen} from "@/components/CreditsPageScreen";
import {LanguageProvider} from "@/language/LanguageProvider";

export default function CreditsPage() {
  return (
    <LanguageProvider>
      <CreditsPageScreen />
    </LanguageProvider>
  );
}