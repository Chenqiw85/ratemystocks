import { Outlet, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LanguageToggle } from "./LanguageToggle";
import { StockSearchForm } from "./StockSearchForm";

export const AppShell = () => {
  const { t } = useTranslation();

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-brand">
          <Link className="app-brand-link" to="/">
            {t("appName")}
          </Link>
          <p className="app-tagline">{t("tagline")}</p>
        </div>
        <nav className="app-nav">
          <Link to="/login">{t("login")}</Link>
          <Link to="/signup">{t("signup")}</Link>
          <Link to="/profile">{t("profile")}</Link>
        </nav>
        <LanguageToggle />
      </header>
      <section className="hero-card">
        <StockSearchForm />
      </section>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
};
