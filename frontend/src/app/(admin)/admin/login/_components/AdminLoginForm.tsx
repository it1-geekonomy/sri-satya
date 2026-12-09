"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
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

function ExternalSiteIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path d="M15 3h6v6" />
      <path d="M10 14 21 3" />
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </svg>
  );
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

  const inputClass = cn(
    "w-full border border-[#d6d6d2] bg-white px-3 font-45-light text-sm text-[#202020]",
    "placeholder:text-[#8e8e8e] transition-colors focus:border-[#202020] focus:outline-none",
    "disabled:cursor-not-allowed disabled:opacity-60",
  );

  return (
    <div className="flex min-h-dvh w-full flex-col bg-[#f7f7f5] text-[#202020]">
      <header className="sticky top-0 z-10 flex h-[52px] shrink-0 items-center justify-between gap-3 border-b border-[#e5e5e2] bg-white px-4 sm:h-14 sm:px-6">
        <Link
          href="/"
          className="inline-flex shrink-0 items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6b1720]"
          aria-label={`${LOGO.alt} – Home`}
        >
          <Image
            src={LOGO.src}
            alt={LOGO.alt}
            width={LOGO.width}
            height={LOGO.height}
            priority
          />
        </Link>

        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "inline-flex h-9 shrink-0 items-center gap-2 border border-[#d6d6d2] bg-[#fafaf9] px-3 font-55-roman text-[10px] tracking-[0.05em] text-[#202020] uppercase transition-colors sm:text-[11px]",
            "hover:border-[#6b1720] hover:bg-white hover:text-[#6b1720]",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1720]",
          )}
        >
          <ExternalSiteIcon className="size-3.5 shrink-0 text-[#6b1720]" />
          <span>View site</span>
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-[420px]">
          <div className="border border-[#e5e5e2] bg-white p-6 sm:p-8">
            <h1 className="font-55-roman text-2xl tracking-[-0.02em] text-[#202020]">
              Sign in
            </h1>

            {submitError ? (
              <div
                role="alert"
                className="mt-5 border-l-2 border-[#6b1720] bg-[#fef8f5] px-4 py-3 font-45-light text-sm text-[#6b1720]"
              >
                {submitError}
              </div>
            ) : null}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block font-55-roman text-xs tracking-[0.04em] text-[#202020] uppercase"
                >
                  Email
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
                  className={cn(inputClass, "mt-2 h-11", fieldErrors.email && "border-[#6b1720]")}
                />
                {fieldErrors.email ? (
                  <p id="admin-email-error" className="mt-1.5 font-45-light text-xs text-[#6b1720]">
                    {fieldErrors.email}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block font-55-roman text-xs tracking-[0.04em] text-[#202020] uppercase"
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
                    placeholder="Your password"
                    value={password}
                    onChange={handlePasswordChange}
                    disabled={submitting}
                    aria-invalid={Boolean(fieldErrors.password)}
                    aria-describedby={
                      fieldErrors.password ? "admin-password-error" : undefined
                    }
                    className={cn(
                      inputClass,
                      "h-11 pr-11",
                      fieldErrors.password && "border-[#6b1720]",
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    disabled={submitting}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded p-1 text-[#626260] transition-colors hover:text-[#202020] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1720] disabled:opacity-50"
                  >
                    <PasswordVisibilityIcon visible={showPassword} />
                  </button>
                </div>
                {fieldErrors.password ? (
                  <p
                    id="admin-password-error"
                    className="mt-1.5 font-45-light text-xs text-[#6b1720]"
                  >
                    {fieldErrors.password}
                  </p>
                ) : null}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-11 w-full cursor-pointer items-center justify-center bg-[#6b1720] px-6 font-55-roman text-xs tracking-[0.06em] text-white uppercase transition-colors hover:bg-[#531118] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1720] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {submitting ? "Signing in…" : "Sign in"}
              </button>
            </form>
          </div>

          <p className="mt-6 text-center font-45-light text-xs text-[#8e8e8e]">
            <Link
              href="/"
              className="text-[#626260] underline-offset-2 transition-colors hover:text-[#6b1720] hover:underline"
            >
              Return to public website
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}