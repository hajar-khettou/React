import { describe, expect, test } from "vitest";
import { DEFAULT_PARAMS, parseCatalogSearch } from "./search";

describe("parseCatalogSearch", () => {
  test("une URL vide donne les valeurs par défaut", () => {
    expect(parseCatalogSearch(new URLSearchParams())).toEqual({
      q: "",
      genre: "tous",
      sort: "title",
      page: 1,
    });
  });

  test("les valeurs invalides sont remplacées par les valeurs par défaut", () => {
    const search = parseCatalogSearch(new URLSearchParams("genre=poesie&page=-3&sort=prix"));
    expect(search).toEqual({ q: "", genre: "tous", sort: "title", page: 1 });
  });

  test("lit les valeurs valides et convertit la page en nombre", () => {
    const search = parseCatalogSearch(new URLSearchParams("q=%20dune%20&genre=sf&sort=-year&page=2"));
    expect(search).toEqual({ q: "dune", genre: "sf", sort: "-year", page: 2 });
  });

  test("DEFAULT_PARAMS contient les valeurs par défaut en chaînes", () => {
    expect(DEFAULT_PARAMS).toEqual({ q: "", genre: "tous", sort: "title", page: "1" });
  });
});
