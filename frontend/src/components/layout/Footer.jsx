import { Link } from "react-router-dom";
import Container from "./Container";

const year = new Date().getFullYear();

export default function Footer() {
  return (
    <footer
      id="contact"
      className="border-t border-stone-200 bg-espresso-900 py-10 text-stone-300"
    >
      <Container className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-serif text-lg font-bold text-white">
            Sajilobihe — Wedding Event &amp; Venue Management System
          </p>
          <p className="mt-1 text-sm text-stone-400">
            Kathmandu Valley Desk: +977 1 4410982 · Verified Banquet &amp; Palace Halls
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-sm">
          <Link to="/venues" className="hover:text-amber-300">
            Explore Venues
          </Link>
          <Link to="/catering" className="hover:text-amber-300">
            Catering &amp; Decor
          </Link>
          <Link to="/about" className="hover:text-amber-300">
            About &amp; RBAC
          </Link>
          <Link to="/login" className="hover:text-amber-300">
            Log in
          </Link>
          <Link to="/register" className="hover:text-amber-300">
            Register
          </Link>
          <Link to="/terms" className="font-medium text-amber-300 hover:text-amber-200">
            Terms &amp; Conditions
          </Link>
        </div>
      </Container>

      <Container className="mt-6 border-t border-white/10 pt-5 text-center text-xs text-stone-400 sm:flex sm:justify-between sm:text-left">
        <p>Guaranteed by Sajilobihe Escrow Protection · Nepal</p>
        <p className="mt-2 sm:mt-0">&copy; {year} Sajilobihe. All rights reserved.</p>
      </Container>
    </footer>
  );
}
