import { describe, expect, it } from "vitest";
import { createI18n, LOCALES, resolveLocale } from "../lib/i18n";
import hi from "../lib/i18n/hi.json";
import kn from "../lib/i18n/kn.json";
import ml from "../lib/i18n/ml.json";
import ta from "../lib/i18n/ta.json";
import te from "../lib/i18n/te.json";

const catalogs = { ta, te, ml, kn, hi };

describe("interface translations", () => {
  it("offers English plus Tamil, Telugu, Malayalam, Kannada and Hindi", () => {
    expect(LOCALES).toEqual(["en", "ta", "te", "ml", "kn", "hi"]);
  });

  it("keeps English as the default for absent or unsupported preferences", () => {
    for (const value of [undefined, null, "", "fr", "zh-TW", "pt-BR", "ta-IN", "../ta", "HI", "hi-IN"]) {
      expect(resolveLocale(value)).toBe("en");
    }
    for (const locale of LOCALES) {
      expect(resolveLocale(locale)).toBe(locale);
    }
  });

  it("renders each interface language from the same keys", () => {
    expect(createI18n("en").t("Campaigns")).toBe("Campaigns");
    expect(createI18n("ta").t("Campaigns")).toBe("பிரச்சாரங்கள்");
    expect(createI18n("hi").t("Settings")).toBe("सेटिंग्स");
  });

  it("allows sentence order to differ between languages", () => {
    const values = { count: 2, total: 5 };
    expect(createI18n("en").t("{count} of {total} campaigns", values)).toBe(
      "2 of 5 campaigns",
    );
    expect(createI18n("ta").t("{count} of {total} campaigns", values)).toBe(
      "5 இல் 2 பிரச்சாரங்கள்",
    );
  });

  it("preserves interpolation values verbatim, including user content and zero", () => {
    const { t } = createI18n("hi");
    expect(t("Hello, {name}!", { name: "{count} <b>Alex</b> $&" })).toBe(
      "नमस्ते, {count} <b>Alex</b> $&!",
    );
    expect(t("{count} campaigns", { count: 0 })).toBe("0 कैंपेन");
  });

  it("translates display labels without changing stored codes or unknown values", () => {
    const codes = ["SENT", "OWNER", "active", "CUSTOM_STATUS"];
    expect(codes.map(createI18n("ta").label)).toEqual([
      ta["Sent"],
      ta["Owner"],
      ta["Active"],
      "CUSTOM_STATUS",
    ]);
    expect(codes).toEqual(["SENT", "OWNER", "active", "CUSTOM_STATUS"]);
    expect(createI18n("ta").label("toString")).toBe("toString");
    expect(createI18n("ta").label("__proto__")).toBe("__proto__");
  });

  it("has complete, plain-text translations with matching interpolation fields", () => {
    const placeholders = (text: string) =>
      [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();
    for (const catalog of Object.values(catalogs)) {
      for (const [source, translation] of Object.entries(catalog)) {
        expect(translation.trim(), source).not.toBe("");
        expect(placeholders(translation), source).toEqual(placeholders(source));
        expect(source, source).not.toMatch(/&(?:[a-z]+|#\d+);/i);
      }
    }
  });

  it("keeps every catalog on exactly the same keys", () => {
    const keys = Object.keys(ta).sort();
    for (const [locale, catalog] of Object.entries(catalogs)) {
      expect(Object.keys(catalog).sort(), locale).toEqual(keys);
    }
  });

  it("renders every language with interpolation and display labels", () => {
    for (const [locale, catalog] of Object.entries(catalogs)) {
      const { t, label } = createI18n(locale as keyof typeof catalogs);
      expect(t("Campaigns")).toBe(catalog["Campaigns"]);
      expect(t("{count} campaigns", { count: 3 })).toBe(
        catalog["{count} campaigns"].replace("{count}", "3"),
      );
      expect(label("SENT")).toBe(catalog["Sent"]);
    }
  });
});
