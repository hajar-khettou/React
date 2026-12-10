import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";
import { Button } from "@/shared/ui/button";
import { bookQueries } from "../api/queries";
import type { Book } from "../api/schemas";
import { Availability } from "./Availability";
import { GenreBadge } from "./GenreBadge";

export function BookCard({ book }: { book: Book }) {
  const [showDetails, setShowDetails] = useState(false);
  const queryClient = useQueryClient();

  function prefetch() {
    void queryClient.prefetchQuery(bookQueries.detail(book.id));
  }

  return (
    <article className="grid content-start gap-2 rounded-xl border p-4">
      <h2 className="font-semibold">{book.title}</h2>
      <div>
        <GenreBadge genre={book.genre} />
      </div>
      <p className="text-sm">{book.author}</p>
      <Availability book={book} />
      <Button
        variant="outline"
        size="sm"
        className="justify-self-start"
        aria-expanded={showDetails}
        onClick={() => setShowDetails((previous) => !previous)}
      >
        {showDetails ? "Moins d'infos" : "Plus d'infos"}
      </Button>
      {showDetails && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 text-sm">
          <dt className="text-muted-foreground">Année</dt>
          <dd>{book.year}</dd>
          <dt className="text-muted-foreground">ISBN</dt>
          <dd>{book.isbn}</dd>
        </dl>
      )}
      <Link
        to={`/catalogue/${book.id}`}
        onMouseEnter={prefetch}
        onFocus={prefetch}
        className="text-sm underline underline-offset-4"
      >
        Voir la fiche
      </Link>
    </article>
  );
}
