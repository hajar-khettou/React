import { Link } from "react-router";
import { cn } from "cn";
import { GenreBadge, type Book } from "@/features/books";
import { daysUntil, formatDate, formatDueIn } from "@/shared/lib/format";
import { Button } from "@/shared/ui/button";

type LoanRowProps = {
  book: Book;
  onReturn: () => void;
};

export function LoanRow({ book, onReturn }: LoanRowProps) {
  const late = book.dueDate !== null && daysUntil(book.dueDate) < 0;

  return (
    <li className="flex flex-wrap items-center gap-3 rounded-xl border p-3">
      <Link to={`/catalogue/${book.id}`} className="font-medium underline-offset-4 hover:underline">
        {book.title}
      </Link>
      <GenreBadge genre={book.genre} />
      {book.dueDate && (
        <span className={cn("text-sm", late ? "font-medium text-destructive" : "text-muted-foreground")}>
          {late
            ? `En retard : ${formatDueIn(book.dueDate)} (${formatDate(book.dueDate)})`
            : `À rendre ${formatDueIn(book.dueDate)} (${formatDate(book.dueDate)})`}
        </span>
      )}
      <Button variant="outline" size="sm" className="ml-auto" onClick={onReturn}>
        Rendre
      </Button>
    </li>
  );
}
