import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { cn } from "cn";
import { ErrorView } from "@/shared/ui/ErrorView";
import { Panel } from "@/shared/ui/Panel";
import { Spinner } from "@/shared/ui/Spinner";
import { bookQueries } from "../api/queries";
import { BookGrid } from "../components/BookGrid";
import { CatalogFilters } from "../components/CatalogFilters";
import { Pagination } from "../components/Pagination";
import { DEFAULT_PARAMS, parseCatalogSearch, type CatalogSearchChanges } from "../search";

export function CatalogPage() {
  const [params, setParams] = useSearchParams();
  const search = parseCatalogSearch(params);
  const { data, error, isPending, isPlaceholderData, refetch } = useQuery(bookQueries.list(search));

  function changeSearch(changes: CatalogSearchChanges, { replace = false } = {}) {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        for (const [key, value] of Object.entries(changes)) {
          if (value === undefined || value === "" || value === DEFAULT_PARAMS[key]) {
            next.delete(key);
          } else {
            next.set(key, value);
          }
        }
        return next;
      },
      { replace },
    );
  }

  return (
    <Panel title="Catalogue">
      <CatalogFilters search={{ ...search, q: params.get("q") ?? "" }} onChange={changeSearch} />
      {isPending ? (
        <Spinner />
      ) : error ? (
        <ErrorView error={error} onRetry={() => void refetch()} />
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            {`${data.items} ${data.items > 1 ? "livres" : "livre"}`}
          </p>
          <div className={cn("transition-opacity", isPlaceholderData && "opacity-50")}>
            <BookGrid books={data.data} />
          </div>
          <Pagination
            page={search.page}
            pages={data.pages}
            onChange={(page) => changeSearch({ page: String(page) })}
          />
        </>
      )}
    </Panel>
  );
}
