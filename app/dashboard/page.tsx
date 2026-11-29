import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { Shell, EmptyState } from "@/components/Shell";
import { LogoutButton } from "./LogoutButton";

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  return (
    <Shell nav={[{ href: "/dashboard", label: "Dashboard" }]}>
      <h1 style={{ fontSize: "var(--md-sys-typescale-headline-medium-size)" }}>Welcome</h1>
      <p>
        Signed in as <strong>{user.email}</strong> &middot; role <strong>{user.role}</strong>
      </p>
      <LogoutButton />
      <div style={{ marginTop: 24 }}>
        <EmptyState
          title="Nothing here yet"
          description="This is the empty-state component. Replace it with your own content as you build on the starter."
        />
      </div>
    </Shell>
  );
}
