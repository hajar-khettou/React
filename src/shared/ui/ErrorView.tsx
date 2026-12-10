import { Button } from "@/shared/ui/button";

type ErrorViewProps = {
  error: unknown;
  onRetry?: () => void;
};

export function ErrorView({ error, onRetry }: ErrorViewProps) {
  const message = error instanceof Error ? error.message : "Une erreur inattendue est survenue.";

  return (
    <div role="alert" className="grid justify-items-start gap-2 rounded-xl border border-destructive/40 p-4">
      <p className="text-destructive">{message}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          Réessayer
        </Button>
      )}
    </div>
  );
}
