import { http, HttpResponse } from "msw";

type MockBook = {
  id: string;
  isbn: string;
  title: string;
  author: string;
  genre: string;
  year: number;
  borrowedBy: string | null;
  dueDate: string | null;
};

const INITIAL_BOOKS: readonly MockBook[] = [
  { id: "1", isbn: "9782266320481", title: "Dune", author: "Frank Herbert", genre: "sf", year: 1965, borrowedBy: null, dueDate: null },
  { id: "2", isbn: "9782070360246", title: "Fondation", author: "Isaac Asimov", genre: "sf", year: 1951, borrowedBy: "u2", dueDate: "2030-01-15" },
  { id: "3", isbn: "9782070408504", title: "Le Petit Prince", author: "Antoine de Saint-Exupéry", genre: "jeunesse", year: 1943, borrowedBy: null, dueDate: null },
  { id: "4", isbn: "9782253004202", title: "Germinal", author: "Émile Zola", genre: "roman", year: 1885, borrowedBy: "u2", dueDate: "2030-01-20" },
];

export const lea = { id: "u2", email: "lea@mediatheque.fr", name: "Léa", role: "member" } as const;
export const admin = { id: "u3", email: "admin@mediatheque.fr", name: "Admin", role: "admin" } as const;

const PASSWORDS: Record<string, string> = { [lea.email]: "lea", [admin.email]: "admin" };
const USERS = [lea, admin];

let books: MockBook[] = structuredClone([...INITIAL_BOOKS]);

export function resetBooks() {
  books = structuredClone([...INITIAL_BOOKS]);
}

function sortBooks(list: MockBook[], sort: string | null): MockBook[] {
  if (sort === "title") return list.toSorted((a, b) => a.title.localeCompare(b.title, "fr"));
  if (sort === "-year") return list.toSorted((a, b) => b.year - a.year);
  if (sort === "dueDate") return list.toSorted((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""));
  return list;
}

export const handlers = [
  http.get("*/api/books", ({ request }) => {
    const params = new URL(request.url).searchParams;
    const title = params.get("title:contains")?.toLowerCase();
    const genre = params.get("genre");
    const borrowedBy = params.get("borrowedBy");

    const filtered = sortBooks(
      books.filter(
        (book) =>
          (!title || book.title.toLowerCase().includes(title)) &&
          (!genre || book.genre === genre) &&
          (!borrowedBy || book.borrowedBy === borrowedBy),
      ),
      params.get("_sort"),
    );

    const page = params.get("_page");
    if (page === null) return HttpResponse.json(filtered);

    const perPage = Number(params.get("_per_page") ?? 10);
    const pages = Math.max(1, Math.ceil(filtered.length / perPage));
    const start = (Number(page) - 1) * perPage;
    return HttpResponse.json({
      data: filtered.slice(start, start + perPage),
      items: filtered.length,
      pages,
    });
  }),

  http.get("*/api/books/:id", ({ params }) => {
    const book = books.find((candidate) => candidate.id === params.id);
    if (!book) return HttpResponse.json({ error: "Not Found" }, { status: 404 });
    return HttpResponse.json(book);
  }),

  http.post("*/api/books", async ({ request }) => {
    const input = (await request.json()) as Omit<MockBook, "id" | "borrowedBy" | "dueDate">;
    if (books.some((book) => book.isbn === input.isbn)) {
      return HttpResponse.json({ error: "isbn_taken" }, { status: 409 });
    }
    const book: MockBook = { ...input, id: String(books.length + 100), borrowedBy: null, dueDate: null };
    books.push(book);
    return HttpResponse.json(book, { status: 201 });
  }),

  http.patch("*/api/books/:id", async ({ params, request }) => {
    const changes = (await request.json()) as Partial<MockBook>;
    const book = books.find((candidate) => candidate.id === params.id);
    if (!book) return HttpResponse.json({ error: "Not Found" }, { status: 404 });
    if (changes.borrowedBy) {
      if (book.borrowedBy) {
        return HttpResponse.json({ error: "already_borrowed" }, { status: 409 });
      }
      if (books.filter((candidate) => candidate.borrowedBy === changes.borrowedBy).length >= 3) {
        return HttpResponse.json({ error: "loan_limit" }, { status: 409 });
      }
    }
    Object.assign(book, changes);
    return HttpResponse.json(book);
  }),

  http.post("*/api/login", async ({ request }) => {
    const { email, password } = (await request.json()) as { email: string; password: string };
    const user = USERS.find((candidate) => candidate.email === email);
    if (!user || PASSWORDS[email] !== password) {
      return HttpResponse.json({ error: "invalid_credentials" }, { status: 401 });
    }
    return HttpResponse.json(user);
  }),
];
