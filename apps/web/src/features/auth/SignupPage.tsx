import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { api } from "../../lib/api";

export const SignupPage = () => {
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { i18n, t } = useTranslation();
  const signupMutation = useMutation({
    mutationFn: api.signup,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["session"] });
      void navigate("/");
    }
  });

  return (
    <section className="content-card">
      <h1>{t("signup")}</h1>
      <form
        className="auth-form"
        onSubmit={(event) => {
          event.preventDefault();
          signupMutation.mutate({
            email,
            displayName,
            password,
            preferredLanguage: i18n.language === "zh-CN" ? "zh-CN" : "en"
          });
        }}
      >
        <input
          className="form-input"
          value={displayName}
          onChange={(event) => setDisplayName(event.target.value)}
          placeholder={t("displayName")}
        />
        <input
          className="form-input"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder={t("email")}
        />
        <input
          className="form-input"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder={t("password")}
        />
        <button className="stock-search-button" type="submit">
          {t("signup")}
        </button>
      </form>
    </section>
  );
};
