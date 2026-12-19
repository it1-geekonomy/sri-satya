import { Typography } from "@/lib/Typography";
import { ArrowButton } from "@/shared/components/arrow-button/ArrowButton";

type DetailStatusProps = {
  /** "loading" → short "Loading…" line · "error" → message + Try again. */
  status: "loading" | "error";
  /** Needed for "error" (the Try again button). Not needed for "loading". */
  onRetry?: () => void;
};

/** Shown on a detail page (blog / project) while its content loads, or if the API could not be reached. */
export function DetailStatus({ status, onRetry }: DetailStatusProps) {
  return (
    <div aria-live="polite" className="flex min-h-80 flex-col items-center justify-center gap-6 px-5 py-16">
      {status === "loading" ? (
        <Typography variant="button-1" as="p" className="font-55-roman uppercase text-[#676767]">
          Loading…
        </Typography>
      ) : (
        <>
          <Typography variant="body-3" className="text-center text-[#2c2c2c]">
            We couldn&apos;t load this page. Please check your connection and try again.
          </Typography>
          <ArrowButton onClick={onRetry}>Try again</ArrowButton>
        </>
      )}
    </div>
  );
}
