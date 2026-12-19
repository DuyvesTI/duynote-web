import { redirect } from "next/navigation";
import { getOptionalSession } from "@/lib/auth/requireUser";
import { AppShell } from "@/components/app/AppShell";

export const dynamic = "force-dynamic";

export default async function AuthenticatedAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getOptionalSession();
  if (!session) {
    redirect("/login");
  }

  return (
    <AppShell
      user={{
        id: session.user.id,
        email: session.user.email,
        displayName: session.user.displayName,
        planId: session.subscription.planId,
        authMode: session.identity.mode,
      }}
    >
      {children}
    </AppShell>
  );
}
