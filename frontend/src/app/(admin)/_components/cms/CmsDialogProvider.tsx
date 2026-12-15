"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";

type ConfirmOptions = {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
};

type PromptOptions = {
  title: string;
  message?: string;
  defaultValue?: string;
  placeholder?: string;
  confirmLabel?: string;
  cancelLabel?: string;
};

type ToastOptions = {
  message: string;
  variant?: "success" | "error" | "info";
  durationMs?: number;
};

type CmsDialogContextValue = {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  prompt: (options: PromptOptions) => Promise<string | null>;
  toast: (options: ToastOptions) => void;
};

const CmsDialogContext = createContext<CmsDialogContextValue | null>(null);

export function useCmsDialog() {
  const ctx = useContext(CmsDialogContext);
  if (!ctx) {
    throw new Error("useCmsDialog must be used within CmsDialogProvider");
  }
  return ctx;
}

export function CmsDialogProvider({ children }: { children: ReactNode }) {
  const [confirmState, setConfirmState] = useState<
    (ConfirmOptions & { resolve: (v: boolean) => void }) | null
  >(null);
  const [promptState, setPromptState] = useState<
    (PromptOptions & { resolve: (v: string | null) => void; value: string }) | null
  >(null);
  const [toastState, setToastState] = useState<
    (ToastOptions & { id: number }) | null
  >(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const confirm = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setConfirmState({ ...options, resolve });
    });
  }, []);

  const prompt = useCallback((options: PromptOptions) => {
    return new Promise<string | null>((resolve) => {
      setPromptState({
        ...options,
        value: options.defaultValue ?? "",
        resolve,
      });
    });
  }, []);

  const toast = useCallback((options: ToastOptions) => {
    const id = Date.now();
    setToastState({ ...options, id });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => {
      setToastState((current) => (current?.id === id ? null : current));
    }, options.durationMs ?? 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!confirmState && !promptState) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (promptState) {
        promptState.resolve(null);
        setPromptState(null);
      } else if (confirmState) {
        confirmState.resolve(false);
        setConfirmState(null);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [confirmState, promptState]);

  const value: CmsDialogContextValue = { confirm, prompt, toast };

  return (
    <CmsDialogContext.Provider value={value}>
      {children}

      {confirmState ? (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#202020]/45 p-4 backdrop-blur-[2px]"
          role="presentation"
          onClick={() => {
            confirmState.resolve(false);
            setConfirmState(null);
          }}
        >
          <div
            role="alertdialog"
            aria-labelledby="cms-confirm-title"
            aria-describedby="cms-confirm-desc"
            className="w-full max-w-md border border-[#e5e5e2] bg-white p-6 shadow-[0_20px_50px_rgba(32,32,32,0.2)]"
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              id="cms-confirm-title"
              className="font-55-roman text-base text-[#202020]"
            >
              {confirmState.title}
            </h2>
            <p
              id="cms-confirm-desc"
              className="mt-2 font-45-light text-sm text-[#626260]"
            >
              {confirmState.message}
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                className="cursor-pointer border border-[#d6d6d2] px-4 py-2 font-55-roman text-xs tracking-[0.06em] text-[#202020] uppercase transition-colors hover:border-[#202020]"
                onClick={() => {
                  confirmState.resolve(false);
                  setConfirmState(null);
                }}
              >
                {confirmState.cancelLabel ?? "Cancel"}
              </button>
              <button
                type="button"
                autoFocus
                className={cn(
                  "cursor-pointer px-4 py-2 font-55-roman text-xs tracking-[0.06em] uppercase text-white transition-colors",
                  confirmState.danger
                    ? "bg-[#6b1720] hover:bg-[#531118]"
                    : "bg-[#202020] hover:bg-[#3a3a38]",
                )}
                onClick={() => {
                  confirmState.resolve(true);
                  setConfirmState(null);
                }}
              >
                {confirmState.confirmLabel ?? "Confirm"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {promptState ? (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#202020]/45 p-4 backdrop-blur-[2px]"
          role="presentation"
          onClick={() => {
            promptState.resolve(null);
            setPromptState(null);
          }}
        >
          <div
            role="dialog"
            aria-labelledby="cms-prompt-title"
            className="w-full max-w-md border border-[#e5e5e2] bg-white p-6 shadow-[0_20px_50px_rgba(32,32,32,0.2)]"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="cms-prompt-title" className="font-55-roman text-base text-[#202020]">
              {promptState.title}
            </h2>
            {promptState.message ? (
              <p className="mt-2 font-45-light text-sm text-[#626260]">
                {promptState.message}
              </p>
            ) : null}
            <input
              type="url"
              autoFocus
              value={promptState.value}
              placeholder={promptState.placeholder ?? "https://"}
              onChange={(e) =>
                setPromptState((s) => (s ? { ...s, value: e.target.value } : s))
              }
              className="mt-4 h-11 w-full border border-[#d6d6d2] bg-white px-3 font-45-light text-sm text-[#202020] focus:border-[#202020] focus:outline-none"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  promptState.resolve(promptState.value);
                  setPromptState(null);
                }
              }}
            />
            <div className="mt-6 flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                className="cursor-pointer border border-[#d6d6d2] px-4 py-2 font-55-roman text-xs tracking-[0.06em] text-[#202020] uppercase"
                onClick={() => {
                  promptState.resolve(null);
                  setPromptState(null);
                }}
              >
                {promptState.cancelLabel ?? "Cancel"}
              </button>
              <button
                type="button"
                className="cursor-pointer bg-[#6b1720] px-4 py-2 font-55-roman text-xs tracking-[0.06em] text-white uppercase hover:bg-[#531118]"
                onClick={() => {
                  promptState.resolve(promptState.value);
                  setPromptState(null);
                }}
              >
                {promptState.confirmLabel ?? "Save"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {toastState ? (
        <div
          className="pointer-events-none fixed inset-x-0 bottom-6 z-[110] flex justify-center px-4"
          role="status"
          aria-live="polite"
        >
          <div
            className={cn(
              "pointer-events-auto max-w-md border px-4 py-3 shadow-[0_8px_24px_rgba(32,32,32,0.15)]",
              toastState.variant === "error"
                ? "border-[#6b1720] bg-[#fef8f5] text-[#6b1720]"
                : toastState.variant === "info"
                  ? "border-[#d6d6d2] bg-white text-[#202020]"
                  : "border-[#d6d6d2] bg-[#202020] text-white",
            )}
          >
            <p className="font-45-light text-sm">{toastState.message}</p>
          </div>
        </div>
      ) : null}
    </CmsDialogContext.Provider>
  );
}