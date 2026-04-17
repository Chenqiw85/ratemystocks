import { type FormEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

export const StockSearchForm = () => {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!query.trim()) {
      return;
    }

    void navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <form className="stock-search-form" onSubmit={handleSubmit}>
      <input
        className="stock-search-input"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={t("searchPlaceholder")}
      />
      <button className="stock-search-button" type="submit">
        {t("searchAction")}
      </button>
    </form>
  );
};
