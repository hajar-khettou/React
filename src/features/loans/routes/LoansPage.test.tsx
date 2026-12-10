import { screen, within } from "@testing-library/react";
import { delay, http, HttpResponse } from "msw";
import { describe, expect, test } from "vitest";
import { lea } from "@/test/handlers";
import { renderApp } from "@/test/render-app";
import { server } from "@/test/server";

async function clickReturn(title: string) {
  const link = await screen.findByRole("link", { name: title });
  const row = link.closest("li");
  if (!row) throw new Error(`Ligne introuvable pour ${title}`);
  return within(row).getByRole("button", { name: "Rendre" });
}

describe("LoansPage", () => {
  test("le retour est optimiste : le livre disparaît sans attendre le serveur", async () => {
    server.use(
      http.patch("*/api/books/:id", async () => {
        await delay("infinite");
        return HttpResponse.json({});
      }),
    );
    const { user } = renderApp("/emprunts", { user: lea });

    await user.click(await clickReturn("Fondation"));

    expect(screen.queryByRole("link", { name: "Fondation" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Germinal" })).toBeInTheDocument();
  });

  test("en cas d'échec, le livre revient dans la liste", async () => {
    server.use(http.patch("*/api/books/:id", () => HttpResponse.json({ error: "boom" }, { status: 500 })));
    const { user } = renderApp("/emprunts", { user: lea });

    await user.click(await clickReturn("Fondation"));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Le retour a échoué : le livre est revenu dans la liste.",
    );
    expect(screen.getByRole("link", { name: "Fondation" })).toBeInTheDocument();
  });
});
