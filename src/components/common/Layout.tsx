import { UserRolesEnum } from "invoice-system-common";
import { useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/auth-context";
import { useRequestLoading } from "../../hooks/useRequestLoading";
import { getInitials } from "../../utils/profile";
import { Button } from "./Button";

const navLinksMap: Partial<
  Record<UserRolesEnum, { path: string; label: string }[]>
> = {
  [UserRolesEnum.TOAA]: [{ path: "/superadmin", label: "Organizations" }],
  [UserRolesEnum.OWNER]: [
    { path: "/owner/users", label: "Users" },
    { path: "/owner/category", label: "Category" },
    { path: "/owner/inventory", label: "Inventory" },
    { path: "/owner/rates", label: "Rates" },
    { path: "/owner/clients", label: "Clients" },
    { path: "/owner/billings", label: "Billings" },
  ],
  [UserRolesEnum.STAFF]: [
    { path: "/staff", label: "Inventory" },
    { path: "/staff/category", label: "Category" },
    { path: "/staff/rates", label: "Rates" },
  ],
};

export interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const loading = useRequestLoading();

  const links = user?.role ? (navLinksMap[user.role] ?? []) : [];
  const profilePath =
    user?.role === UserRolesEnum.TOAA
      ? "/superadmin/profile"
      : user?.role === UserRolesEnum.STAFF
        ? "/staff/profile"
        : "/owner/profile";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 bg-slate-900 text-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
          <Link
            to="/"
            className="flex-1 text-lg font-bold tracking-tight text-sky-300 hover:text-sky-200"
          >
            InvoiceSystem
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {links.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                aria-current={location.pathname === link.path ? "page" : undefined}
                className={`rounded-md px-3 py-2 text-sm transition-colors ${
                  location.pathname === link.path
                    ? "bg-slate-800 text-sky-300"
                    : "text-slate-200 hover:bg-slate-800 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            ))}
            {user && (
              <>
                <button
                  type="button"
                  aria-label="Profile"
                  onClick={() => navigate(profilePath)}
                  className="ml-2 flex h-9 w-9 items-center justify-center rounded-full bg-sky-200 text-xs font-bold text-slate-900"
                >
                  {getInitials(user.name)}
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-md px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white"
                >
                  Logout
                </button>
              </>
            )}
          </nav>

          <button
            type="button"
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-md p-2 text-slate-200 hover:bg-slate-800 md:hidden"
          >
            ☰
          </button>
        </div>

        {mobileOpen && (
          <nav
            aria-label="Mobile"
            className="border-t border-slate-800 px-4 py-3 md:hidden"
          >
            <div className="flex flex-col gap-1">
              {links.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md px-3 py-2 text-sm text-slate-200 hover:bg-slate-800"
                >
                  {link.label}
                </Link>
              ))}
              {user && (
                <div className="mt-2 flex items-center gap-2 border-t border-slate-800 pt-3">
                  <Button variant="secondary" onClick={() => navigate(profilePath)}>
                    Profile
                  </Button>
                  <Button variant="ghost" onClick={handleLogout} className="text-slate-200">
                    Logout
                  </Button>
                </div>
              )}
            </div>
          </nav>
        )}

        {loading && (
          <div
            className="h-1 w-full animate-pulse bg-sky-400"
            role="progressbar"
            aria-label="Loading"
          />
        )}
      </header>
      <main className="mx-auto max-w-7xl p-4 sm:p-6">{children}</main>
    </div>
  );
}
