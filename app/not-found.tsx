import Link from "next/link";
import { Shell, EmptyState } from "@/components/Shell";

export default function NotFound() {
  return (
    <Shell>
      <EmptyState
        title="Page not found"
        description="The page you are looking for does not exist or was moved."
        action={<Link href="/">Go home</Link>}
      />
    </Shell>
  );
}
