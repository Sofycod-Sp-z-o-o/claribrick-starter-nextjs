import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { Shell } from "@/components/Shell";
import { LoginForm } from "./LoginForm";

export default async function LoginPage() {
  const user = await getSessionUser();
  if (user) redirect("/dashboard");

  return (
    <Shell>
      <h1 style={{ fontSize: "var(--md-sys-typescale-headline-medium-size)" }}>Sign in</h1>
      <LoginForm />
    </Shell>
  );
}
