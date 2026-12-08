"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  resendVerificationAction,
  type AuthFormState,
} from "@/app/actions/auth";

const initial: AuthFormState = {};

type Props = {
  email?: string;
  askEmail?: boolean;
};

export function ResendVerificationForm({
  email = "",
  askEmail = false,
}: Props) {
  const [state, formAction, pending] = useActionState(
    resendVerificationAction,
    initial,
  );

  return (
    <form className="auth-form" action={formAction}>
      {askEmail || !email ? (
        <label className="auth-field">
          <span>E-posta</span>
          <input
            type="email"
            name="email"
            required
            defaultValue={email}
            placeholder="ornek@mail.com"
          />
        </label>
      ) : (
        <input type="hidden" name="email" value={email} />
      )}

      {state.error ? (
        <p className="auth-error" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.ok && state.message ? (
        <p className="form-ok" role="status">
          {state.message}
        </p>
      ) : null}
      {state.verifyUrl ? (
        <div className="verify-dev-link">
          <p>Doğrulama bağlantısı:</p>
          <Link href={state.verifyUrl}>{state.verifyUrl}</Link>
        </div>
      ) : null}

      <button
        type="submit"
        className="btn btn--ghost auth-submit"
        disabled={pending}
      >
        {pending ? "Gönderiliyor…" : "Doğrulama e-postasını tekrar gönder"}
      </button>
    </form>
  );
}
