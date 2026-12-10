import { readFileSync } from "node:fs";
import { z } from "zod";
import { BookSchema } from "../src/features/books/api/schemas.ts";

const DatabaseSchema = z.object({ books: z.array(z.unknown()) });

const path = process.argv[2] ?? "db.json";
const database = DatabaseSchema.parse(JSON.parse(readFileSync(path, "utf8")));

let validCount = 0;
for (const [index, book] of database.books.entries()) {
  const result = BookSchema.safeParse(book);
  if (result.success) {
    validCount += 1;
  } else {
    console.log(`Livre n°${index + 1} refusé :`);
    console.log(z.prettifyError(result.error));
    console.log();
  }
}

console.log(`${path} : ${validCount} livres valides, ${database.books.length - validCount} refusés.`);
