import { useTranslation } from "react-i18next";
import { i18n } from "../app/i18n";

export const LanguageToggle = () => {
  const { i18n: activeI18n } = useTranslation();

  return (
    <div className="language-toggle" role="group" aria-label="Language switcher">
      <button
        className="language-button"
        type="button"
        aria-pressed={activeI18n.language === "en"}
        onClick={() => void i18n.changeLanguage("en")}
      >
        EN
      </button>
      <button
        className="language-button"
        type="button"
        aria-pressed={activeI18n.language === "zh-CN"}
        onClick={() => void i18n.changeLanguage("zh-CN")}
      >
        中文
      </button>
    </div>
  );
};
