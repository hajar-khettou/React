import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router";
import { useAuthStore } from "@/features/auth";
import { HttpError } from "@/shared/api/http";
import { formatDueIn } from "@/shared/lib/format";
import { Button } from "@/shared/ui/button";
import { useBorrowBook } from "../api/mutations";
import { bookQueries } from "../api/queries";
import type { Book } from "../api/schemas";
import { Availability } from "../components/Availability";
import { GenreBadge } from "../components/GenreBadge";

const BORROW_ERRORS: Record<string, string> = {
  already_borrowed: "Quelqu'un vient d'emprunter ce livre.",
  loan_limit: "Vous avez déjà 3 emprunts : rendez un livre d'abord.",
};

function borrowErrorMessage(error: Error): string {
  if (error instanceof HttpError && error.status === 409 && error.code) {
    return BORROW_ERRORS[error.code] ?? "L'emprunt a été refusé.";
  }
  return "L'emprunt a échoué, réessayez.";
}

export function BookPage() {
  const { bookId = "" } = useParams();
  const { data: book } = useSuspenseQuery(bookQueries.detail(bookId));

  return (
    <article className="grid justify-items-start gap-3">
      <Link to="/catalogue" className="text-sm underline underline-offset-4">
        &lt;- Retour au catalogue
      </Link>
      <h1 className="text-2xl font-semibold">{book.title}</h1>
      <GenreBadge genre={book.genre} />
      <p>{book.author}</p>
      <p className="text-sm text-muted-foreground">{book.year}</p>
      <BorrowSection book={book} />
    </article>
  );
}

function BorrowSection({ book }: { book: Book }) {
  const user = useAuthStore((state) => state.user);
  const borrow = useBorrowBook();

  if (user && book.borrowedBy === user.id && book.dueDate) {
    return <p>{`Vous avez emprunté ce livre : à rendre ${formatDueIn(book.dueDate)}.`}</p>;
  }

  return (
    <div className="grid justify-items-start gap-2">
      <Availability book={book} />
      {book.borrowedBy === null &&
        (user ? (
          <Button
            disabled={borrow.isPending}
            onClick={() => borrow.mutate({ bookId: book.id, userId: user.id })}
          >
            {borrow.isPending ? "Emprunt…" : "Emprunter"}
          </Button>
        ) : (
          <Link
            to={`/login?redirect=${encodeURIComponent(`/catalogue/${book.id}`)}`}
            className="text-sm underline underline-offset-4"
          >
            Se connecter pour emprunter
          </Link>
        ))}
      {borrow.error && (
        <p role="alert" className="text-sm text-destructive">
          {borrowErrorMessage(borrow.error)}
        </p>
      )}
    </div>
  );
}
