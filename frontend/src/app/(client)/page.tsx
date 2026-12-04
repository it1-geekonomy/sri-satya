import { Typography } from "@/lib/Typography";

export default function HomePage() {
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-4 px-6 py-24">
      <Typography variant="heading-1">Sri Satya</Typography>
      <Typography variant="body-1" className="text-foreground/70">
        Frontend foundation is ready.
      </Typography>
    </section>
  );
}
