"use client";

/**
 * Dashboard chrome in the viralos-landing style, laid out like an enterprise
 * SaaS console: a fixed left sidebar with grouped, icon-led navigation (the
 * active item gets the yellow highlight), and a slim top bar with the page
 * title and the connected Instagram account. Below lg the sidebar becomes a
 * slide-in drawer.
 */

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import LanguageSwitcher from "@/components/language-switcher";
import type { StaticMessageKey } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/provider";

type NavItem = { label: StaticMessageKey; href: string; icon: React.ReactNode };

const icon = (d: string) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="size-[18px] shrink-0"
  >
    <path d={d} />
  </svg>
);

// Grouped the way the work flows: watch, automate, configure.
const navGroups: NavItem[][] = [
  [
    { label: "Dashboard", href: "/dashboard", icon: icon("M3 13h8V3H3zM13 21h8v-8h-8zM3 21h8v-6H3zM13 11h8V3h-8z") },
    { label: "Overview", href: "/overview", icon: icon("M3 3v18h18M7 15l4-4 3 3 6-6") },
    { label: "Inbox", href: "/inbox", icon: icon("M22 12h-6l-2 3h-4l-2-3H2M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z") },
  ],
  [
    { label: "Campaigns", href: "/campaigns", icon: icon("M13 2 3 14h9l-1 8 10-12h-9l1-8z") },
    { label: "DM Logs", href: "/logs", icon: icon("M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01") },
  ],
  [
    // Hidden for now; the pages still exist.
    // { label: "API & MCP", href: "/integrations", icon: icon("m16 18 6-6-6-6M8 6l-6 6 6 6") },
    // Hidden for now; the pages still exist.
    // { label: "Diagnostics", href: "/diagnostics", icon: icon("M22 12h-4l-3 9L9 3l-3 9H2") },
    { label: "Settings", href: "/settings", icon: icon("M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z") },
  ],
];

const pageTitles: Record<string, StaticMessageKey> = {
  "/dashboard": "Dashboard",
  "/overview": "Overview",
  "/inbox": "Inbox",
  "/campaigns/import": "Import campaigns",
  "/campaigns": "Campaigns",
  "/campaigns/new": "New Campaign",
  "/automations": "Campaigns",
  "/automations/new": "New Campaign",
  "/logs": "DM Logs",
  "/settings": "Settings",
  "/integrations": "API & MCP",
  "/diagnostics": "Diagnostics",
};

interface DashboardShellProps {
  children: React.ReactNode;
  instagramUsername: string | null;
  instagramAccountCount: number;
}

function isActive(pathname: string, href: string) {
  if (pathname === href || pathname.startsWith(`${href}/`)) return true;
  // The old /automations routes are campaigns under another name.
  return href === "/campaigns" && pathname.startsWith("/automations");
}

export default function DashboardShell({
  children,
  instagramUsername,
  instagramAccountCount,
}: DashboardShellProps) {
  const { t } = useI18n();
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const title: StaticMessageKey =
    pageTitles[pathname] ??
    (pathname.endsWith("/edit")
      ? "Edit campaign"
      : pathname.startsWith("/campaigns/")
        ? "Campaign details"
        : "Dashboard");

  return (
    // h-dvh, not h-screen: on mobile browsers the URL bar eats into 100vh, which
    // would push the composer and pagination controls below the fold.
    <div className="flex h-dvh overflow-hidden bg-white">
      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 max-w-[85vw] shrink-0 flex-col border-r border-black/10 bg-white transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        <div className="flex h-16 items-center border-b border-black/10 px-5">
          <Link href="/dashboard" aria-label="Viralos" onClick={() => setDrawerOpen(false)}>
            <Image
              src="/viralos-logo.png"
              alt="Viralos"
              width={300}
              height={80}
              priority
              className="h-8 w-auto max-w-[9rem] object-contain"
            />
          </Link>
        </div>

        <nav aria-label={t("Menu")} className="flex-1 overflow-y-auto px-3 py-4">
          {navGroups.map((group, index) => (
            <ul
              key={index}
              className={`space-y-1 ${index > 0 ? "mt-4 border-t border-black/10 pt-4" : ""}`}
            >
              {group.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                        active
                          ? "bg-highlight text-black shadow-[inset_0_0_0_1.5px_#000]"
                          : "text-[#3a3a3a] hover:bg-surface hover:text-black"
                      }`}
                    >
                      <span className={active ? "text-black" : "text-accent"}>{item.icon}</span>
                      {t(item.label)}
                    </Link>
                  </li>
                );
              })}
            </ul>
          ))}
        </nav>

        <div className="border-t border-black/10 p-4">
          {instagramAccountCount > 0 ? (
            <div className="flex items-center gap-3 rounded-xl bg-surface px-3 py-2.5">
              <span
                aria-hidden="true"
                className="size-8 shrink-0 rounded-full bg-linear-to-br from-highlight via-accent to-[#0f6a8a] p-[2px]"
              >
                <span className="block size-full rounded-full border-2 border-white bg-surface" />
              </span>
              <span className="min-w-0 truncate text-sm font-semibold text-black">
                {instagramAccountCount > 1
                  ? t("{count} accounts", { count: instagramAccountCount })
                  : `@${instagramUsername}`}
              </span>
            </div>
          ) : (
            <a href="/api/instagram/connect" className="sticker sticker-yellow sticker-sm w-full">
              {t("Connect Instagram")}
            </a>
          )}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header
          className="flex shrink-0 items-center justify-between gap-3 border-b border-black/10 bg-white px-4 lg:px-8"
          // Installed to the home screen the app starts at the very top of the
          // display; the inset is 0 in a browser tab and on desktop.
          style={{
            height: "calc(4rem + env(safe-area-inset-top))",
            paddingTop: "env(safe-area-inset-top)",
          }}
        >
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="shrink-0 rounded-lg border border-black/15 p-2 text-black hover:bg-surface lg:hidden"
              aria-label={t("Toggle sidebar")}
            >
              {icon("M3 6h18M3 12h18M3 18h18")}
            </button>
            <h1 className="truncate text-lg font-semibold tracking-tight text-black sm:text-xl">
              {t(title)}
            </h1>
          </div>
          <LanguageSwitcher compact />
        </header>

        {/* overflow-x-hidden: enabling vertical scrolling makes the browser
            allow horizontal scrolling too, which lets a wide child drag the
            whole page sideways on a phone. */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8 lg:px-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
