import { Link, isRouteErrorResponse, useRouteError } from "react-router";
import { ErrorView } from "@/shared/ui/ErrorView";
import { Panel } from "@/shared/ui/Panel";

export function RouteError() {
  const error = useRouteError();

  if (isRouteErrorResponse(error) && error.status === 404) {
    return (
      <Panel title="Page introuvable">
        <p>{typeof error.data === "string" ? error.data : "Cette page n'existe pas."}</p>
        <Link to="/catalogue" className="text-sm underline underline-offset-4">
          Retour au catalogue
        </Link>
      </Panel>
    );
  }

  return <ErrorView error={error} />;
}
