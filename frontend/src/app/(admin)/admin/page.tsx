import { Typography } from "@/shared/components/Typography";

export default function AdminDashboardPage() {
  return (
    <div className="flex flex-col gap-2">
      <Typography variant="h3" as="h1">
        Dashboard
      </Typography>
      <Typography variant="body" className="text-foreground/70">
        Admin area placeholder.
      </Typography>
    </div>
  );
}
