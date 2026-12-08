"use client";

import { useActionState } from "react";
import { registerAction, type AuthFormState } from "@/app/actions/auth";

const initial: AuthFormState = {};

type Props = {
  nextPath?: string;
};

export function RegisterForm({ nextPath = "/catalogue" }: Props) {
  const [state, formAction, pending] = useActionState(registerAction, initial);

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
          autoComplete="new-password"
          required
          minLength={6}
          placeholder="En az 6 karakter"
        />
      </label>

      <label className="auth-field">
        <span>Şifre tekrar</span>
        <input
          type="password"
          name="passwordConfirm"
          autoComplete="new-password"
          required
          minLength={6}
          placeholder="••••••••"
        />
      </label>

      {state.error ? (
        <p className="auth-error" role="alert">
          {state.error}
        </p>
      ) : null}

      <button type="submit" className="btn btn--primary auth-submit" disabled={pending}>
        {pending ? "Kaydediliyor…" : "Kayıt ol"}
      </button>
    </form>
  );
}
