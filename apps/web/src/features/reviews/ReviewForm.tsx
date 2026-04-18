import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { api } from "../../lib/api";

type ReviewFormProps = {
  ticker: string;
};

export const ReviewForm = ({ ticker }: ReviewFormProps) => {
  const [score, setScore] = useState("");
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState("");
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const saveReviewMutation = useMutation({
    mutationFn: (input: { score: number; comment: string }) => api.saveReview(ticker, input),
    onSuccess: async () => {
      setStatus(t("saved"));
      await queryClient.invalidateQueries({ queryKey: ["stock", ticker] });
    }
  });

  return (
    <form
      className="review-form"
      onSubmit={(event) => {
        event.preventDefault();
        saveReviewMutation.mutate({
          score: Number(score),
          comment
        });
      }}
    >
      <label className="form-field">
        <span>{t("score")}</span>
        <input
          aria-label={t("score")}
          className="form-input"
          type="number"
          min="0"
          max="5"
          step="0.1"
          value={score}
          onChange={(event) => setScore(event.target.value)}
        />
      </label>
      <label className="form-field">
        <span>{t("comment")}</span>
        <textarea
          aria-label={t("comment")}
          className="form-textarea"
          maxLength={280}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
        />
      </label>
      <button className="stock-search-button" type="submit">
        {t("saveRating")}
      </button>
      {status ? <p className="status-text">{status}</p> : null}
    </form>
  );
};
