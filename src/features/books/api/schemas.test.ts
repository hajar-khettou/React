import { describe, expect, test } from "vitest";
import { z } from "zod";
import { BookInputSchema, isValidIsbn13 } from "./schemas";

const validInput = {
  isbn: "9782253063339",
  title: "Les Fourmis",
  author: "Bernard Werber",
  genre: "roman",
  year: 1991,
};

describe("isValidIsbn13", () => {
  test("accepte un ISBN dont la clé est correcte", () => {
    expect(isValidIsbn13("9782253063339")).toBe(true);
  });

  test("refuse une clé de contrôle fausse", () => {
    expect(isValidIsbn13("9782253063338")).toBe(false);
  });

  test("refuse ce qui ne fait pas 13 chiffres", () => {
    expect(isValidIsbn13("978225306333")).toBe(false);
    expect(isValidIsbn13("978225306333X")).toBe(false);
  });
});

describe("BookInputSchema", () => {
  test("accepte une saisie valide et retire les espaces", () => {
    const result = BookInputSchema.parse({ ...validInput, title: "  Les Fourmis  " });
    expect(result.title).toBe("Les Fourmis");
  });

  test("donne des messages en français pour une saisie vide", () => {
    const result = BookInputSchema.safeParse({ isbn: "", title: "", author: "", genre: "roman" });
    expect(result.success).toBe(false);
    const { fieldErrors } = z.flattenError(result.error!);
    expect(fieldErrors.title).toContain("Titre obligatoire");
    expect(fieldErrors.author).toContain("Auteur obligatoire");
    expect(fieldErrors.isbn).toContain("L'ISBN compte 13 chiffres");
    expect(fieldErrors.year).toContain("Année obligatoire");
  });

  test("signale une clé de contrôle invalide", () => {
    const result = BookInputSchema.safeParse({ ...validInput, isbn: "9782253063338" });
    expect(z.flattenError(result.error!).fieldErrors.isbn).toEqual(["Clé de contrôle invalide"]);
  });

  test("refuse un genre inconnu et une année hors limites", () => {
    const result = BookInputSchema.safeParse({ ...validInput, genre: "poesie", year: 1200 });
    const { fieldErrors } = z.flattenError(result.error!);
    expect(fieldErrors.genre).toEqual(["Genre inconnu"]);
    expect(fieldErrors.year?.[0]).toMatch(/entre 1450 et/);
  });
});
