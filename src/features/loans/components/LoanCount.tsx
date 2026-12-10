import { useQuery } from "@tanstack/react-query";
import { bookQueries } from "@/features/books";

export function LoanCount({ userId }: { userId: string }) {
  const { data } = useQuery(bookQueries.borrowedBy(userId));

  if (!data) return null;

  return (
    <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium" title="Emprunts en cours">
      {data.length}
    </span>
  );
}
