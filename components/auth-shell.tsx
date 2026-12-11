import Image from "next/image";

/**
 * Login layout modelled on Instagram's sign-in screen: a phone showing a DM
 * thread on the left, a compact sign-in card on the right. Colours, type and
 * buttons follow the viralos-landing theme.
 */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] items-center justify-center bg-white px-5 pb-10 pt-2">
      <div className="flex w-full max-w-[880px] items-center justify-center gap-10 lg:gap-14">
        <PhonePreview />
        <div className="w-full max-w-[380px] space-y-4">{children}</div>
      </div>
    </div>
  );
}

export function AuthCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-[1.75rem] border border-black/10 bg-white px-8 py-10 shadow-[0_28px_70px_-36px_rgba(21,133,172,0.55)] sm:px-10">
      {children}
    </div>
  );
}

export function AuthLogo() {
  return (
    <Image
      src="/viralos-logo.png"
      alt="Viralos"
      width={300}
      height={80}
      priority
      className="mx-auto h-11 w-auto object-contain"
    />
  );
}

/** Decorative: the product in one glance, a comment turning into a DM. */
function PhonePreview() {
  return (
    <div
      aria-hidden="true"
      className="relative hidden h-[560px] w-[300px] shrink-0 md:block"
    >
      <div className="absolute -left-6 top-10 h-[480px] w-[260px] -rotate-6 rounded-[2.4rem] bg-highlight" />
      <div className="relative h-full w-full rounded-[2.6rem] border-2 border-black bg-white p-3 shadow-[6px_6px_0_0_#000]">
        <div className="flex h-full flex-col overflow-hidden rounded-[2rem] bg-surface">
          <div className="flex items-center gap-3 border-b border-black/10 bg-white px-4 pb-3 pt-6">
            <div className="size-9 rounded-full bg-linear-to-br from-[#F6F648] via-[#1585AC] to-[#0f6a8a] p-[2px]">
              <div className="size-full rounded-full border-2 border-white bg-surface" />
            </div>
            <div>
              <p className="text-sm font-semibold text-black">yourbrand</p>
              <p className="text-[11px] text-accent">Active now</p>
            </div>
          </div>
          <div className="flex flex-1 flex-col justify-end gap-2.5 px-3 pb-4">
            <p className="mx-auto mb-1 rounded-full bg-white px-3 py-1 text-[10px] font-medium text-muted">
              Commented “LINK” on your reel
            </p>
            <div className="max-w-[78%] rounded-2xl rounded-bl-md bg-white px-3.5 py-2.5 text-[13px] text-[#1a1a1a]">
              LINK please 🙏
            </div>
            <div className="ml-auto max-w-[82%] rounded-2xl rounded-br-md bg-accent px-3.5 py-2.5 text-[13px] text-white">
              Here you go! Tap below for the full guide 👇
            </div>
            <div className="ml-auto rounded-xl border-2 border-black bg-highlight px-3 py-2 text-[12px] font-semibold text-black">
              Open the guide ↗
            </div>
            <div className="max-w-[60%] rounded-2xl rounded-bl-md bg-white px-3.5 py-2.5 text-[13px] text-[#1a1a1a]">
              Thank you!! 💛
            </div>
          </div>
          <div className="mx-3 mb-3 rounded-full border border-black/10 bg-white px-4 py-2 text-[12px] text-muted">
            Message…
          </div>
        </div>
      </div>
    </div>
  );
}
