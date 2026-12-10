import { describe, expect, test } from "vitest";
import { addDays, daysUntil, formatDate, formatDueIn, toIsoDate } from "./format";

describe("format", () => {
  const today = new Date(2026, 10, 25, 15, 0);

  test("formatDate affiche une date ISO en toutes lettres", () => {
    expect(formatDate("2026-12-09")).toBe("9 décembre 2026");
  });

  test("daysUntil compte les jours, négatifs si la date est passée", () => {
    expect(daysUntil("2026-12-09", today)).toBe(14);
    expect(daysUntil("2026-11-20", today)).toBe(-5);
    expect(daysUntil("2026-11-25", today)).toBe(0);
  });

  test("formatDueIn formule un délai relatif", () => {
    expect(formatDueIn("2026-11-26", today)).toBe("demain");
    expect(formatDueIn("2026-12-09", today)).toBe("dans 14 jours");
    expect(formatDueIn("2026-11-22", today)).toBe("il y a 3 jours");
  });

  test("addDays renvoie une nouvelle date sans modifier l'originale", () => {
    const start = new Date(2026, 10, 26);
    const result = addDays(start, 21);
    expect(toIsoDate(result)).toBe("2026-12-17");
    expect(toIsoDate(start)).toBe("2026-11-26");
    expect(result).not.toBe(start);
  });

  test("toIsoDate utilise les composantes locales, même à 0 h 30", () => {
    expect(toIsoDate(new Date(2026, 0, 1, 0, 30))).toBe("2026-01-01");
  });
});
