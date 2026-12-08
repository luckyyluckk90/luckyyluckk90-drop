"use client";

import { useState } from "react";
import Link from "next/link";
import { LoginForm } from "@/components/login-form";
import { RegisterForm } from "@/components/register-form";

type Mode = "login" | "register";

type Props = {
  initialMode?: Mode;
  nextPath: string;
  reasonText?: string | null;
};

export function AuthPanel({
  initialMode = "login",
  nextPath,
  reasonText = null,
}: Props) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const isLogin = mode === "login";

  return (
    <section className="auth-panel" aria-labelledby="auth-title">
      <p className="auth-panel__eyebrow">Drop hesabı</p>
      <h1 id="auth-title">{isLogin ? "Giriş yap" : "Kayıt ol"}</h1>
      <p className="auth-panel__lead">
        {isLogin
          ? "Satın almak için giriş yapman ve e-postanı doğrulamış olman gerekir."
          : "Üye olduktan sonra e-posta doğrulaması gerekir. Doğrulamadan satın alma yapılamaz."}
      </p>

      <div className="auth-tabs" role="tablist" aria-label="Hesap">
        <button
          type="button"
          role="tab"
          aria-selected={isLogin}
          className={
            isLogin ? "auth-tabs__btn auth-tabs__btn--on" : "auth-tabs__btn"
          }
          onClick={() => setMode("login")}
        >
          Giriş
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!isLogin}
          className={
            !isLogin ? "auth-tabs__btn auth-tabs__btn--on" : "auth-tabs__btn"
          }
          onClick={() => setMode("register")}
        >
          Kayıt
        </button>
      </div>

      {reasonText && isLogin ? (
        <p className="auth-error" role="status">
          {reasonText}
        </p>
      ) : null}

      <div role="tabpanel">
        {isLogin ? (
          <LoginForm nextPath={nextPath} />
        ) : (
          <RegisterForm nextPath={nextPath} />
        )}
      </div>

      {isLogin ? (
        <p className="auth-switch">
          Doğrulama maili gelmedi mi?{" "}
          <Link href="/verify-email/pending">Tekrar gönder</Link>
        </p>
      ) : null}
    </section>
  );
}
