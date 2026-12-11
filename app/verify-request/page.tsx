import { getI18n } from "@/lib/i18n/server";
import Link from "next/link";
import { AuthCard, AuthLogo, AuthShell } from "@/components/auth-shell";

export async function generateMetadata() {
  const { t } = await getI18n();
  return {
    title: t("Check your email - Viralos"),
    description: t("A sign-in link was sent to your email."),
  };
}

export default async function VerifyRequestPage() {
  const { t } = await getI18n();
  return (
    <AuthShell>
      <AuthCard>
        <AuthLogo />
        <div className="mt-8 text-center">
          <h1 className="text-xl font-semibold tracking-tight">{t("Check your email")}</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {t("We sent you a secure sign-in link. Open it on this device to continue.")}
          </p>
        </div>
      </AuthCard>
      <div className="rounded-[1.25rem] border border-black/10 bg-white px-6 py-5 text-center text-sm">
        <Link href="/login" className="font-semibold text-accent hover:underline">
          {t("Back to sign in")}
        </Link>
      </div>
    </AuthShell>
  );
}
