"use client";

import { useActionState } from "react";
import { loginAction, type AuthFormState } from "@/app/actions/auth";

const initial: AuthFormState = {};

type Props = {
  nextPath?: string;
};

export function LoginForm({ nextPath = "/account" }: Props) {
  const [state, formAction, pending] = useActionState(loginAction, initial);

  return (
    <form className="auth-form" action={formAction}>
      <input type="hidden" name="next" value={nextPath} />

      <label className="auth-field">
        <span>E-posta</span>
        <input
          type="email"
          name="email"
          autoComplete="email"
          required
          placeholder="ornek@mail.com"
        />
      </label>

      <label className="auth-field">
        <span>Şifre</span>
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          required
          placeholder="••••••••"
        />
      </label>

      {state.error ? (
        <p className="auth-error" role="alert">
          {state.error}
        </p>
      ) : null}

      <button type="submit" className="btn btn--primary auth-submit" disabled={pending}>
        {pending ? "Giriş yapılıyor…" : "Giriş yap"}
      </button>
    </form>
  );
}
