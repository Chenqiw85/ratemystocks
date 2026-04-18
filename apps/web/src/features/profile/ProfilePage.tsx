import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api } from "../../lib/api";

export const ProfilePage = () => {
  const { t } = useTranslation();
  const { data, isLoading } = useQuery({
    queryKey: ["my-reviews"],
    queryFn: api.myReviews
  });

  if (isLoading) {
    return <p>{t("loading")}</p>;
  }

  return (
    <section className="content-card">
      <h1>{t("profile")}</h1>
      <ul className="review-list">
        {data?.map((review) => (
          <li className="review-list-item" key={review.id}>
            <p>
              {review.ticker} - {review.score}
            </p>
            <small>{review.comment}</small>
          </li>
        ))}
      </ul>
    </section>
  );
};
