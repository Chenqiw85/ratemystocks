import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../../lib/api";

export const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const redirect = searchParams.get("redirect");
  const redirectTarget =
    redirect && redirect.startsWith("/") && !redirect.startsWith("//") ? redirect : "/";
  const loginMutation = useMutation({
    mutationFn: api.login,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["session"] });
      void navigate(redirectTarget);
    }
  });

  return (
    <section className="content-card">
      <h1>{t("login")}</h1>
      <form
        className="auth-form"
        onSubmit={(event) => {
          event.preventDefault();
          loginMutation.mutate({ email, password });
        }}
      >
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
          {t("login")}
        </button>
      </form>
    </section>
  );
};
