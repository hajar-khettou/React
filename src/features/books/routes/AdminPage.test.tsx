import { screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { admin, lea } from "@/test/handlers";
import { renderApp } from "@/test/render-app";

async function openForm() {
  const result = renderApp("/admin", { user: admin });
  await result.user.click(await screen.findByRole("button", { name: "Nouveau livre" }));
  return result;
}

describe("AdminPage", () => {
  test("un lecteur est redirigé vers le catalogue", async () => {
    const { router } = renderApp("/admin", { user: lea });
    await screen.findByRole("heading", { name: "Catalogue" });
    expect(router.state.location.pathname).toBe("/catalogue");
  });

  test("affiche les erreurs des champs invalides", async () => {
    const { user } = await openForm();
    await user.click(screen.getByRole("button", { name: "Enregistrer" }));

    expect(await screen.findByText("Titre obligatoire")).toBeInTheDocument();
    expect(screen.getByText("Auteur obligatoire")).toBeInTheDocument();
    expect(screen.getByText("L'ISBN compte 13 chiffres")).toBeInTheDocument();
    expect(screen.getByText("Année obligatoire")).toBeInTheDocument();
    expect(screen.getByLabelText("Titre")).toHaveAttribute("aria-invalid", "true");
  });

  test("affiche l'erreur du serveur quand l'ISBN est déjà présent", async () => {
    const { user } = await openForm();
    await user.type(screen.getByLabelText("Titre"), "Dune");
    await user.type(screen.getByLabelText("Auteur"), "Frank Herbert");
    await user.type(screen.getByLabelText("ISBN"), "9782266320481");
    await user.type(screen.getByLabelText("Année"), "1965");
    await user.click(screen.getByRole("button", { name: "Enregistrer" }));

    expect(await screen.findByText("Cet ISBN est déjà au catalogue")).toBeInTheDocument();
  });

  test("crée le livre puis ouvre sa fiche", async () => {
    const { user, router } = await openForm();
    await user.type(screen.getByLabelText("Titre"), "Les Fourmis");
    await user.type(screen.getByLabelText("Auteur"), "Bernard Werber");
    await user.type(screen.getByLabelText("ISBN"), "9782253063339");
    await user.type(screen.getByLabelText("Année"), "1991");
    await user.click(screen.getByRole("button", { name: "Enregistrer" }));

    expect(await screen.findByRole("heading", { name: "Les Fourmis", level: 1 })).toBeInTheDocument();
    expect(router.state.location.pathname).toMatch(/^\/catalogue\/.+/);
  });
});
