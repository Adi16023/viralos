import { redirect } from "next/navigation";
import { auth, EMAIL_PROVIDER_ID, signIn } from "@/lib/auth";
import { getI18n } from "@/lib/i18n/server";
import { getCampaignTemplate } from "@/lib/templates/campaign-templates";
import { DemoNotice } from "@/components/demo-notice";
import { isPublicDemoHost } from "@/lib/env";
import { AuthCard, AuthLogo, AuthShell } from "@/components/auth-shell";

const GITHUB_URL = "https://github.com/Adi16023/viralos";
const SETUP_DOCS_URL = `${GITHUB_URL}/blob/main/docs/setup.md`;

export async function generateMetadata() {
  const { t } = await getI18n();
  return {
    title: t("Login - Viralos"),
    description: t("Sign in to manage Instagram comment-to-DM campaigns."),
  };
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{
    checkEmail?: string;
    callbackUrl?: string;
    template?: string;
  }>;
}) {
  const { t } = await getI18n();
  if (await isPublicDemoHost()) {
    return (
      <AuthShell>
        <AuthCard>
          <AuthLogo />
          <h1 className="mt-8 text-center text-xl font-semibold tracking-tight">
            {t("Sign-in is off on this demo")}
          </h1>
          <p className="mt-3 text-center text-sm leading-relaxed text-muted">
            {t("This is the public demo — it doesn’t create real accounts or send DMs. To use Viralos for real, clone it and run your own instance with your own Meta app and domain.")}
          </p>
          <a
            href={SETUP_DOCS_URL}
            target="_blank"
            rel="noreferrer"
            className="sticker sticker-yellow mt-8 w-full"
          >
            {t("Clone it yourself")} ↗
          </a>
        </AuthCard>
      </AuthShell>
    );
  }

  // Checked against the database, not the cookie, so a stale cookie shows the
  // form instead of bouncing between here and the dashboard.
  const session = await auth();
  if (session?.user?.id) redirect("/dashboard");

  const params = await searchParams;
  const checkEmail = params.checkEmail === "1";
  const selectedTemplate = getCampaignTemplate(params.template);
  const templateCallbackUrl = selectedTemplate
    ? `/campaigns/new?template=${selectedTemplate.slug}`
    : null;
  const callbackUrl = params.callbackUrl ?? templateCallbackUrl ?? "/dashboard";

  async function sendMagicLink(formData: FormData) {
    "use server";
    await signIn(EMAIL_PROVIDER_ID, {
      email: String(formData.get("email") ?? ""),
      redirectTo: callbackUrl,
    });
  }

  return (
    <AuthShell>
      <DemoNotice variant="panel" />
      <AuthCard>
        <AuthLogo />

        {checkEmail ? (
          <div className="mt-8 text-center">
            <h1 className="text-xl font-semibold tracking-tight">{t("Check your email")}</h1>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {t("We sent you a secure sign-in link. Open it on this device to continue.")}
            </p>
          </div>
        ) : (
          <>
            <p className="mt-6 text-center text-[15px] font-medium leading-snug text-muted">
              {selectedTemplate
                ? t("Sign in to use the {name} template.", { name: selectedTemplate.title })
                : t("Sign in by email, then connect your Instagram professional account.")}
            </p>

            {selectedTemplate && (
              <div className="mt-5 rounded-2xl bg-surface px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                  {t("Template selected")}
                </p>
                <p className="mt-1 text-sm font-medium">{selectedTemplate.title}</p>
              </div>
            )}

            <form action={sendMagicLink} className="mt-7 space-y-4">
              <label htmlFor="email" className="sr-only">
                {t("Work email")}
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder={t("Work email")}
                className="w-full rounded-xl border border-black/15 bg-surface px-4 py-3.5 text-sm text-black placeholder:text-[#7a8a90] focus:border-accent focus:bg-white"
              />
              <button type="submit" className="sticker sticker-yellow w-full">
                {t("Email me a magic link")}
              </button>
            </form>
          </>
        )}
      </AuthCard>

      {checkEmail && (
        <div className="rounded-[1.25rem] border border-black/10 bg-white px-6 py-5 text-center text-sm">
          <a href="/login" className="font-semibold text-accent hover:underline">
            {t("Back to sign in")}
          </a>
        </div>
      )}
    </AuthShell>
  );
}
