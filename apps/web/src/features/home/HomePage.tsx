import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { RatingSummary } from "../../components/RatingSummary";
import { api } from "../../lib/api";

export const HomePage = () => {
  const { t } = useTranslation();
  const { data, isLoading } = useQuery({
    queryKey: ["home"],
    queryFn: api.home
  });

  if (isLoading) {
    return <p>{t("loading")}</p>;
  }

  return (
    <section className="page-grid">
      <article className="content-card">
        <h1>{t("topRated")}</h1>
        <ul className="stock-list">
          {data?.topRated.map((stock) => (
            <li className="stock-list-item" key={stock.id}>
              <Link className="stock-link" to={`/stocks/${stock.ticker}`}>
                <span>{stock.nameZh}</span>
                {stock.nameEn ? <small>{stock.nameEn}</small> : null}
              </Link>
              <RatingSummary averageScore={stock.averageScore} ratingCount={stock.ratingCount} />
            </li>
          ))}
        </ul>
      </article>
      <article className="content-card muted-card">
        <h2>{t("recentlyActive")}</h2>
        <ul className="stock-list">
          {data?.recentlyActive.map((stock) => (
            <li className="stock-list-item compact-row" key={stock.id}>
              <Link className="stock-link" to={`/stocks/${stock.ticker}`}>
                <span>{stock.nameZh}</span>
                <small>{stock.ticker}</small>
              </Link>
            </li>
          ))}
        </ul>
      </article>
    </section>
  );
};
