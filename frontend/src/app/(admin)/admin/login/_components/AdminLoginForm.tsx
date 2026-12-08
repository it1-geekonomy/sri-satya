"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Typography } from "@/lib/Typography";
import { cn } from "@/lib/cn";
import { LOGO } from "@/shared/constants/navbar";
import {
  clearAdminSession,
  fetchCurrentAdmin,
  getStoredToken,
  loginAdmin,
  saveAdminSession,
} from "../../../_lib/auth";

type FieldErrors = {
  email?: string;
  password?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INPUT_CLASS =
  "mt-2 w-full border-b border-[#c9c9c5] bg-transparent pb-2.5 font-45-light text-base text-[#202020] placeholder:text-[#8e8e8e] transition-colors focus:border-[#202020] focus:outline-none disabled:opacity-60 autofill:shadow-[inset_0_0_0px_1000px_#ffffff] autofill:[-webkit-text-fill-color:#202020]";

function validateFields(email: string, password: string): FieldErrors {
  const errors: FieldErrors = {};

  if (!email.trim()) {
    errors.email = "Email address is required.";
  } else if (!EMAIL_PATTERN.test(email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (!password) {
    errors.password = "Password is required.";
  } else if (password.length < 6) {
    errors.password = "Password must be at least 6 characters.";
  }

  return errors;
}

function PasswordVisibilityIcon({ visible }: { visible: boolean }) {
  const shared = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "size-5",
    "aria-hidden": true as const,
  };

  if (visible) {
    return (
      <svg {...shared}>
        <path d="M10.733 5.076A10.744 10.744 0 0 1 12 5c6.667 0 10 7 10 7a16.4 16.4 0 0 1-3.574 4.318" />
        <path d="M6.343 6.343C3.843 8.253 2 12 2 12a16.4 16.4 0 0 0 7.637 5.557" />
        <path d="M14.121 14.121A3 3 0 0 1 9.88 9.88" />
        <path d="m2 2 20 20" />
      </svg>
    );
  }

  return (
    <svg {...shared}>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) return;

    let cancelled = false;
    fetchCurrentAdmin(token)
      .then(() => {
        if (!cancelled) router.replace("/admin");
      })
      .catch(() => {
        if (!cancelled) clearAdminSession();
      });

    return () => {
      cancelled = true;
    };
  }, [router]);

  const handleEmailChange = (event: ChangeEvent<HTMLInputElement>) => {
    setEmail(event.target.value);
    if (fieldErrors.email) {
      setFieldErrors((prev) => ({ ...prev, email: undefined }));
    }
    if (submitError) setSubmitError(null);
  };

  const handlePasswordChange = (event: ChangeEvent<HTMLInputElement>) => {
    setPassword(event.target.value);
    if (fieldErrors.password) {
      setFieldErrors((prev) => ({ ...prev, password: undefined }));
    }
    if (submitError) setSubmitError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors = validateFields(email, password);
    if (errors.email || errors.password) {
      setFieldErrors(errors);
      setSubmitError(null);
      return;
    }

    setFieldErrors({});
    setSubmitError(null);
    setSubmitting(true);

    try {
      const session = await loginAdmin(email, password);
      saveAdminSession(session);
      router.replace("/admin");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to sign in. Please try again.";
      setSubmitError(message);
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen min-h-dvh w-full flex-col bg-[#f4f4f2] text-[#202020]">
      <header className="shrink-0 px-5 py-6 sm:px-8 sm:py-8">
        <div className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex shrink-0 items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6b1720]"
          >
            <Image
              src={LOGO.src}
              alt={LOGO.alt}
              width={LOGO.width}
              height={LOGO.height}
              priority
              className="h-10 w-auto sm:h-12"
            />
          </Link>

          <Link
            href="/"
            className="shrink-0 font-55-roman text-[11px] tracking-[0.1em] text-[#626260] uppercase transition-colors hover:text-[#202020] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6b1720] sm:text-xs"
          >
            Back to website
          </Link>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-5 pb-8 sm:px-8">
        <div className="w-full max-w-[460px] border border-[#e2e2de] bg-white p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] sm:p-10">
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="size-3.5 shrink-0 bg-[#6b1720]" />
            <Typography
              as="p"
              variant="label-2"
              className="font-55-roman! text-xs tracking-[0.22em] text-black uppercase"
            >
              Admin CMS
            </Typography>
          </div>

          <Typography
            as="h1"
            variant="heading-4"
            className="mt-5 font-55-roman! leading-[1.2] tracking-[-0.02em] text-[#202020]"
          >
            Sign in
          </Typography>

          <Typography
            as="p"
            variant="body-3"
            className="mt-2 font-45-light! leading-[1.45] text-[#626260]"
          >
            Enter your administrator credentials to manage website content.
          </Typography>

          {submitError && (
            <div
              role="alert"
              className="mt-6 border-l-2 border-[#6b1720] bg-[#fef8f5] px-4 py-3 font-45-light text-sm text-[#6b1720]"
            >
              {submitError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-6">
            <div>
              <label
                htmlFor="admin-email"
                className="block font-55-roman text-sm tracking-[0.02em] text-[#202020]"
              >
                Email address
              </label>
              <input
                id="admin-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="admin@srisatya.org"
                value={email}
                onChange={handleEmailChange}
                disabled={submitting}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? "admin-email-error" : undefined}
                className={cn(INPUT_CLASS, fieldErrors.email && "border-[#6b1720]")}
              />
              {fieldErrors.email && (
                <p id="admin-email-error" className="mt-1.5 font-45-light text-xs text-[#6b1720]">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block font-55-roman text-sm tracking-[0.02em] text-[#202020]"
              >
                Password
              </label>
              <div className="relative mt-2">
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  placeholder="Enter your password"
                  value={password}
                  onChange={handlePasswordChange}
                  disabled={submitting}
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? "admin-password-error" : undefined}
                  className={cn(
                    INPUT_CLASS,
                    "mt-0 pr-11",
                    fieldErrors.password && "border-[#6b1720]",
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  disabled={submitting}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute top-1/2 right-0 -translate-y-1/2 cursor-pointer p-1.5 text-[#626260] transition-colors hover:text-[#202020] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1720] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <PasswordVisibilityIcon visible={showPassword} />
                </button>
              </div>
              {fieldErrors.password && (
                <p
                  id="admin-password-error"
                  className="mt-1.5 font-45-light text-xs text-[#6b1720]"
                >
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex h-12 w-full cursor-pointer items-center justify-center bg-[#6b1720] px-6 font-55-roman text-sm tracking-[0.06em] text-white uppercase transition-colors duration-200 hover:bg-[#531118] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6b1720] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </div>
      </main>

      <footer className="shrink-0 border-t border-[#e2e2de] bg-[#f4f4f2] px-5 py-6 sm:px-8">
        <p className="mx-auto max-w-[1200px] text-center font-45-light text-xs leading-relaxed text-[#8e8e8e]">
          <span className="text-[#626260]">Sri Satya Constructions</span>
          <span className="mx-2 text-[#c9c9c5]" aria-hidden="true">
            |
          </span>
          Internal Content Management System
        </p>
      </footer>
    </div>
  );
}