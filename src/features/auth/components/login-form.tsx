"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { RequiredMark } from "@/components/ui/required-mark";
import { routes } from "@/constants/routes";
import { useLogin } from "../hooks/use-auth-mutations";

export function LoginForm() {
  const router = useRouter();
  const login = useLogin();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const failure = login.data?.ok === false ? login.data : null;
  const usernameError = failure?.errors?.username?.[0];
  const passwordError = failure?.errors?.password?.[0];
  const formError = login.isError
    ? "Kirish amalga oshmadi. Qayta urinib ko‘ring."
    : usernameError || passwordError
      ? undefined
      : failure?.message;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (login.isPending) return;

    const formData = new FormData(event.currentTarget);
    login.mutate(
      {
        username: String(formData.get("username") ?? ""),
        password: String(formData.get("password") ?? ""),
      },
      {
        onSuccess(result) {
          if (result.ok) router.replace(routes.home);
        },
      },
    );
  }

  return (
    <main className="login-card" aria-labelledby="page-title">
      <header className="card-header">
        <Image className="wordmark" src="/lidpro-wordmark-dark.png" alt="LidPro CRM" width={924} height={152} unoptimized />
      </header>
      <div className="card-content">
        <div className="intro">
          <h1 id="page-title">Tizimga kirish</h1>
          <p>Login va parolingizni kiriting.</p>
        </div>
        <form method="post" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="username">Login<RequiredMark /></label>
            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="Loginingizni kiriting"
              maxLength={64}
              required
              aria-invalid={Boolean(usernameError)}
              aria-describedby={usernameError ? "username-error" : undefined}
            />
            {usernameError && <p className="field-error" id="username-error" role="alert">{usernameError}</p>}
          </div>
          <div className="field">
            <label htmlFor="password">Parol<RequiredMark /></label>
            <div className="password-field">
              <input
                id="password"
                name="password"
                type={passwordVisible ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Parolingizni kiriting"
                required
                aria-invalid={Boolean(passwordError)}
                aria-describedby={passwordError ? "password-error" : undefined}
              />
              <button
                type="button"
                className="password-toggle"
                aria-controls="password"
                aria-label="Parolni ko‘rsatish"
                aria-pressed={passwordVisible}
                onClick={() => setPasswordVisible(!passwordVisible)}
              >
                <span className="eye" aria-hidden="true" />
              </button>
            </div>
            {passwordError && <p className="field-error" id="password-error" role="alert">{passwordError}</p>}
          </div>
          {formError && <p className="field-error" role="alert">{formError}</p>}
          <button className="primary-button" type="submit" disabled={login.isPending}>
            {login.isPending ? "Kirilmoqda…" : "Kirish"}
          </button>
        </form>
      </div>
    </main>
  );
}
