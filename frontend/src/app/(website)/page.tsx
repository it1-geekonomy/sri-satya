import Link from "next/link";
import { Typography } from "@/shared/components/Typography";

export default function HomePage() {
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-4 px-6 py-24">
      <Typography variant="overline" className="text-foreground/60">
        Day 1
      </Typography>
      <Typography variant="h1">Sri Satya</Typography>
      <Typography variant="body-lg" className="text-foreground/70">
        Frontend foundation is ready.{" "}
        <Link href="/fonts" className="underline underline-offset-4">
          Preview the type scale →
        </Link>
      </Typography>
    </section>
  );
}
