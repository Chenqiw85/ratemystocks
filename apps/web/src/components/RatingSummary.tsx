import { useTranslation } from "react-i18next";

type RatingSummaryProps = {
  averageScore: number;
  ratingCount: number;
};

export const RatingSummary = ({ averageScore, ratingCount }: RatingSummaryProps) => {
  const { t } = useTranslation();

  return (
    <div className="rating-summary">
      <strong>{averageScore.toFixed(1)} / 5.0</strong>
      <p>
        {ratingCount} {t("ratingsLabel")}
      </p>
    </div>
  );
};
