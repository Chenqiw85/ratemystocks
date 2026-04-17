import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { RatingSummary } from "../../components/RatingSummary";
import { api } from "../../lib/api";

export const StockSearchPage = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const { data, isLoading } = useQuery({
    queryKey: ["search", query],
    queryFn: () => api.searchStocks(query),
    enabled: Boolean(query)
  });

  if (isLoading) {
    return <p>{t("loading")}</p>;
  }

  return (
    <section className="content-card">
      <h1>{t("searchResults")}</h1>
      <ul className="stock-list">
        {data?.map((stock) => (
          <li className="stock-list-item" key={stock.id}>
            <Link className="stock-link" to={`/stocks/${stock.ticker}`}>
              <span>{stock.nameZh}</span>
              <small>{stock.nameEn ?? stock.ticker}</small>
            </Link>
            <RatingSummary averageScore={stock.averageScore} ratingCount={stock.ratingCount} />
          </li>
        ))}
      </ul>
    </section>
  );
};
