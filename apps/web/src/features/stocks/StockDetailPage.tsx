import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";
import { RatingSummary } from "../../components/RatingSummary";
import { api } from "../../lib/api";
import { useSession } from "../../lib/session";
import { ReviewForm } from "../reviews/ReviewForm";

export const StockDetailPage = () => {
  const { ticker = "" } = useParams();
  const { t } = useTranslation();
  const session = useSession();
  const { data, isLoading } = useQuery({
    queryKey: ["stock", ticker],
    queryFn: () => api.stockDetail(ticker),
    enabled: Boolean(ticker)
  });

  if (isLoading || !data) {
    return <p>{t("loading")}</p>;
  }

  return (
    <section className="page-grid">
      <article className="content-card">
        <div className="detail-heading">
          <div>
            <h1>{data.nameZh}</h1>
            <p>{data.nameEn}</p>
          </div>
          <RatingSummary averageScore={data.averageScore} ratingCount={data.ratingCount} />
        </div>
        {session.data ? (
          <ReviewForm ticker={ticker} />
        ) : (
          <p className="detail-callout">
            <Link to={`/login?redirect=${encodeURIComponent(`/stocks/${ticker}`)}`}>{t("signInToRate")}</Link>
          </p>
        )}
      </article>
      <article className="content-card">
        <h2>{t("recentReviews")}</h2>
        <ul className="review-list">
          {data.recentReviews.map((review) => (
            <li className="review-list-item" key={review.id}>
              <p>{review.comment}</p>
              <small>
                {review.authorName} · {review.score.toFixed(1)}
              </small>
            </li>
          ))}
        </ul>
      </article>
    </section>
  );
};
