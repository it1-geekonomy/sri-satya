import { Typography } from "@/lib/Typography";

export default function AdminDashboardPage() {
  return (
    <div className="flex flex-col gap-2">
      <Typography variant="heading-3" as="h1">
        Dashboard
      </Typography>
      <Typography variant="body-2" className="text-foreground/70">
        Admin area placeholder.
      </Typography>
    </div>
  );
}
