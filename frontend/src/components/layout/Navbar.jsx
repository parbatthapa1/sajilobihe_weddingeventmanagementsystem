import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import Container from "./Container";
import Button from "../ui/Button";
import { useAuth } from "../../context/useAuth";

const navItems = [
  { label: "Home", to: "/" },
  { label: "Venues", to: "/venues" },
  { label: "Catering & Decor", to: "/catering" },
  { label: "Gallery", to: "/reviews" },
  { label: "About", to: "/about" },
  { label: "Terms", to: "/terms" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    setOpen(false);
    navigate("/");
  }

  const initials = (user?.name || "U")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 border-b border-[#DDD4C5] bg-white shadow-[0_2px_8px_rgba(24,24,27,0.04)]">
      <Container className="flex min-h-16 items-center justify-between gap-4 py-3">
        <Link to="/" className="flex items-center gap-3 whitespace-nowrap">
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#DDD4C5] bg-[#F4EFE6] font-['Newsreader',Georgia,serif] text-[20px] font-semibold text-[#18181B]"
          >
            S
          </span>
          <span className="flex flex-col">
            <span className="font-['Newsreader',Georgia,serif] text-[20px] leading-6 font-semibold tracking-tight text-[#18181B]">
              Sajilobihe
            </span>
            <span className="text-[14px] leading-4 text-[#52525B]">
              Wedding Hall Booking, Nepal
            </span>
          </span>
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-6 lg:flex"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `whitespace-nowrap text-[14px] leading-5 transition-colors duration-[180ms] ease-out ${
                  isActive
                    ? "border-b-2 border-[#B8110A] py-1 font-medium text-[#B8110A]"
                    : "py-1 font-normal text-[#52525B] hover:text-[#18181B]"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <>
              <Link
                to="/profile"
                className="flex min-h-12 items-center gap-2 whitespace-nowrap rounded-[6px] border border-[#DDD4C5] bg-[#F4EFE6] px-3 text-[14px] font-medium text-[#18181B] transition-colors duration-[180ms] ease-out hover:border-[#18181B] hover:bg-[#EAE2D4]"
              >
                {user.profile_picture ? (
                  <img
                    src={user.profile_picture}
                    alt={user.name}
                    className="h-6 w-6 rounded-[6px] object-cover"
                  />
                ) : (
                  <span className="flex h-6 w-6 items-center justify-center rounded-[6px] bg-[#18181B] text-[14px] font-medium text-white">
                    {initials}
                  </span>
                )}
                <span>Profile</span>
              </Link>
              <Button as={Link} to="/dashboard" variant="outline" className="min-h-12 px-4 text-[14px]">
                {user.role === "admin"
                  ? "Admin Console"
                  : user.role === "owner"
                    ? "Owner Console"
                    : "Dashboard"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={handleLogout}
                className="min-h-12 px-3 text-[14px]"
              >
                Log out
              </Button>
            </>
          ) : (
            <>
              <Button
                as={Link}
                to="/login"
                variant="outline"
                className="min-h-12 px-4 text-[14px]"
              >
                Log in
              </Button>
              <Button
                as={Link}
                to="/register"
                className="min-h-12 px-4 text-[14px]"
              >
                Register
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-[6px] border border-[#DDD4C5] bg-white px-4 text-[14px] font-medium text-[#18181B] transition-colors duration-[180ms] ease-out hover:border-[#18181B] hover:bg-[#EAE2D4] lg:hidden"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="mobile-nav"
        >
          {open ? "Close" : "Menu"}
        </button>
      </Container>

      {open && (
        <div
          id="mobile-nav"
          className="border-t border-[#DDD4C5] bg-white lg:hidden"
        >
          <Container className="flex flex-col gap-2 py-4">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-[6px] px-3 py-3 text-[16px] leading-6 transition-colors duration-[180ms] ease-out ${
                    isActive
                      ? "bg-[#B8110A] font-medium text-white"
                      : "text-[#18181B] hover:bg-[#EAE2D4]"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            <div className="mt-2 flex flex-col gap-3 border-t border-[#DDD4C5] pt-4">
              {user ? (
                <>
                  <Button
                    as={Link}
                    to="/profile"
                    variant="outline"
                    onClick={() => setOpen(false)}
                  >
                    Profile ({user.name})
                  </Button>
                  <Button
                    as={Link}
                    to="/dashboard"
                    variant="outline"
                    onClick={() => setOpen(false)}
                  >
                    Dashboard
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
                    Register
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
