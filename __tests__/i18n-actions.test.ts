import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const store = vi.hoisted(() => ({ get: vi.fn(), set: vi.fn() }));
vi.mock("next/headers", () => ({ cookies: async () => store }));

import { setLocale } from "../lib/i18n/actions";
import { getI18n } from "../lib/i18n/server";
import { LOCALE_COOKIE } from "../lib/i18n";

beforeEach(() => vi.clearAllMocks());
afterEach(() => vi.unstubAllEnvs());

describe("language preference", () => {
  it("renders a saved language on the server before hydration", async () => {
    store.get.mockReturnValue({ value: "ta" });
    const { locale, t } = await getI18n();
    expect(store.get).toHaveBeenCalledWith(LOCALE_COOKIE);
    expect(locale).toBe("ta");
    expect(t("Settings")).toBe("அமைப்புகள்");
  });

  it.each([
    ["te", "సెట్టింగ్‌లు"],
    ["ml", "ക്രമീകരണങ്ങൾ"],
    ["kn", "ಸೆಟ್ಟಿಂಗ್‌ಗಳು"],
    ["hi", "सेटिंग्स"],
  ])("renders %s from the saved cookie", async (value, settings) => {
    store.get.mockReturnValue({ value });
    const { locale, t } = await getI18n();
    expect(locale).toBe(value);
    expect(t("Settings")).toBe(settings);
  });

  it("falls back to English for a language that is no longer offered", async () => {
    store.get.mockReturnValue({ value: "zh-TW" });
    expect((await getI18n()).locale).toBe("en");
  });

  it("falls back to English for an invalid cookie", async () => {
    store.get.mockReturnValue({ value: "unsupported" });
    expect((await getI18n()).locale).toBe("en");
  });

  it("persists only the language cookie, across routes and browser restarts", async () => {
    vi.stubEnv("NODE_ENV", "production");
    await setLocale("ta");
    expect(store.set).toHaveBeenCalledExactlyOnceWith(LOCALE_COOKIE, "ta", {
      path: "/",
      maxAge: 31_536_000,
      sameSite: "lax",
      httpOnly: true,
      secure: true,
    });
  });

  it("allows switching back to English during local development", async () => {
    vi.stubEnv("NODE_ENV", "development");
    await setLocale("en");
    expect(store.set).toHaveBeenCalledWith(
      LOCALE_COOKIE,
      "en",
      expect.objectContaining({ secure: false }),
    );
  });

  it("rejects an unsupported locale without writing cookies", async () => {
    await expect(setLocale("en; path=/")).rejects.toThrow("Unsupported locale");
    expect(store.set).not.toHaveBeenCalled();
  });
});
