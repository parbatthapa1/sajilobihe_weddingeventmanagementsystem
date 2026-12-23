import { Link } from "react-router-dom";
import Container from "./Container";

const year = new Date().getFullYear();

export default function Footer() {
  return (
    <footer
      id="contact"
      className="border-t border-slate-200 bg-white py-8 text-slate-600"
    >
      <Container className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-base font-bold text-slate-900">
            Sajilobihe — Wedding Event &amp; Venue Management System
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Support Desk: +977 1 4410982 | Kathmandu, Nepal
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-sm">
          <Link to="/venues" className="hover:text-brand-600">
            Explore Venues
          </Link>
          <Link to="/catering" className="hover:text-brand-600">
            Catering &amp; Decor
          </Link>
          <Link to="/reviews" className="hover:text-brand-600">
            Reviews &amp; Gallery
          </Link>
          <Link to="/about" className="hover:text-brand-600">
            About &amp; RBAC
          </Link>
          <Link to="/login" className="hover:text-brand-600">
            Log in
          </Link>
          <Link to="/register" className="hover:text-brand-600">
            Register
          </Link>
          <Link to="/terms" className="font-medium text-brand-600 hover:underline">
            Terms &amp; Conditions
          </Link>
        </div>
      </Container>

      <Container className="mt-5 border-t border-slate-100 pt-4 text-center text-xs text-slate-500 sm:flex sm:justify-between sm:text-left">
        <p>ST5007CEM Web Development Project</p>
        <p className="mt-1 sm:mt-0">&copy; {year} Sajilobihe. All rights reserved.</p>
      </Container>
    </footer>
  );
}
