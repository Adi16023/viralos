import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

// The app has no public front page: the marketing site lives in the
// viralos-landing repo. Signed-in users land on the dashboard, everyone else
// on the login screen.
export default async function Home() {
  const session = await auth();
  redirect(session?.user?.id ? "/dashboard" : "/login");
}
