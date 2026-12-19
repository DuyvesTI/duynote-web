import { redirect } from "next/navigation";

export default async function AuthCallbackPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string; state?: string }>;
}) {
  const params = await searchParams;
  if (params.code) {
    const query = new URLSearchParams({ code: params.code });
    if (params.state) query.set("state", params.state);
    redirect(`/api/auth/callback?${query.toString()}`);
  }
  redirect("/login");
}
