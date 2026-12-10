import { Suspense } from "react";
import { Link, NavLink, Outlet, useNavigation } from "react-router";
import { cn } from "cn";
import { UserMenu, useAuthStore } from "@/features/auth";
import { LoanCount } from "@/features/loans";
import { ThemeToggle } from "@/features/theme";
import { Spinner } from "@/shared/ui/Spinner";

function navLinkClass({ isActive }: { isActive: boolean }) {
  return cn(
    "text-sm underline-offset-4 hover:underline",
    isActive ? "font-semibold underline" : "text-muted-foreground",
  );
}

export function RootLayout() {
  const navigation = useNavigation();
  const user = useAuthStore((state) => state.user);

  return (
    <div className="min-h-svh">
      {navigation.state === "loading" && (
        <div className="fixed inset-x-0 top-0 z-50 h-0.5 bg-primary" aria-hidden="true" />
      )}
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-6 p-4">
          <Link to="/" className="text-lg font-bold">
            Médiathèque
          </Link>
          <nav aria-label="Navigation principale" className="flex items-center gap-4">
            <NavLink to="/catalogue" className={navLinkClass}>
              Catalogue
            </NavLink>
            {user && (
              <span className="flex items-center gap-1">
                <NavLink to="/emprunts" className={navLinkClass}>
                  Mes emprunts
                </NavLink>
                <LoanCount userId={user.id} />
              </span>
            )}
            {user?.role === "admin" && (
              <NavLink to="/admin" className={navLinkClass}>
                Administration
              </NavLink>
            )}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <UserMenu />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl p-4">
        <Suspense fallback={<Spinner />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}
