import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import Container from "./Container";
import Button from "../ui/Button";
import { useAuth } from "../../context/useAuth";

const navItems = [
  { label: "Explore Venues", to: "/venues" },
  { label: "Catering & Decor", to: "/catering" },
  { label: "About & RBAC", to: "/about" },
  { label: "Terms & Conditions", to: "/terms" },
];

function BrandLogo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 group">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-espresso-900 text-amber-300 shadow-xs">
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 20.5s-7-4.35-7-9.5a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.15-7 9.5-7 9.5Z"
          />
        </svg>
      </span>
      <span className="font-serif text-xl font-bold tracking-tight text-stone-900 group-hover:text-brand-700">
        Sajilobihe
      </span>
    </Link>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    setOpen(false);
    navigate("/");
  }

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-4">
        <BrandLogo />

        <nav className="hidden items-center gap-6 md:flex">
          {navItems.map((item) =>
            item.to.startsWith("/#") ? (
              <a
                key={item.to}
                href={item.to}
                className="text-sm font-medium text-stone-600 transition-colors hover:text-brand-700"
              >
                {item.label}
              </a>
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${
                    isActive
                      ? "text-brand-700 font-semibold"
                      : "text-stone-600 hover:text-brand-700"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ),
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <span className="hidden text-xs font-medium text-stone-500 lg:inline">
            +977 1 4410982
          </span>
          {user ? (
            <>
              <Button as={Link} to="/dashboard" variant="outline" className="px-4">
                {user.role === "admin"
                  ? "Admin Portal"
                  : user.role === "owner"
                    ? "Owner Portal"
                    : "My Bookings"}
              </Button>
              <Button type="button" variant="ghost" onClick={handleLogout} className="px-3">
                Log out
              </Button>
            </>
          ) : (
            <>
              <Button as={Link} to="/login" variant="outline" className="px-4">
                Log in
              </Button>
              <Button as={Link} to="/register" className="px-4">
                Get started
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="min-h-11 rounded-lg px-3.5 text-sm font-semibold text-stone-700 hover:bg-stone-100 md:hidden"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
        >
          {open ? "Close" : "Menu"}
        </button>
      </Container>

      {open && (
        <div className="border-t border-stone-200 bg-white md:hidden">
          <Container className="flex flex-col gap-1 py-3">
            {navItems.map((item) =>
              item.to.startsWith("/#") ? (
                <a
                  key={item.to}
                  href={item.to}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-3 text-base text-stone-700 hover:bg-stone-100"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-3 text-base text-stone-700 hover:bg-stone-100"
                >
                  {item.label}
                </Link>
              ),
            )}
            <div className="mt-2 flex flex-col gap-2 border-t border-stone-100 pt-3">
              {user ? (
                <>
                  <Button
                    as={Link}
                    to="/dashboard"
                    variant="outline"
                    onClick={() => setOpen(false)}
                  >
                    {user.role === "admin"
                  ? "Admin Portal"
                  : user.role === "owner"
                    ? "Owner Portal"
                    : "My Bookings"} ({user.name})
                  </Button>
                  <Button type="button" variant="ghost" onClick={handleLogout}>
                    Log out
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    as={Link}
                    to="/login"
                    variant="outline"
                    onClick={() => setOpen(false)}
                  >
                    Log in
                  </Button>
                  <Button
                    as={Link}
                    to="/register"
                    onClick={() => setOpen(false)}
                  >
                    Get started
                  </Button>
                </>
              )}
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
