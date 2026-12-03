/** Public website shell. Header / footer components go in shared/components. */
export default function WebsiteLayout({ children }: { children: React.ReactNode }) {
  return <main className="flex flex-1 flex-col">{children}</main>;
}
