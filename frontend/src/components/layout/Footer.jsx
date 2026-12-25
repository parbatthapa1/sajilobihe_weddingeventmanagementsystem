import { Link } from "react-router-dom";
import Container from "./Container";

const year = new Date().getFullYear();

export default function Footer() {
  return (
    <footer
      id="contact"
      className="border-t border-[#DDD4C5] bg-white py-16 text-[#52525B]"
    >
      <Container className="grid gap-8 md:grid-cols-12">
        <div className="md:col-span-6">
          <Link to="/" className="inline-block">
            <img
              src="/images/sajilobihe-logo.png"
              alt="Sajilobihe — Wedding Hall Booking, Nepal"
              className="h-10 w-auto object-contain"
            />
          </Link>
          <p className="mt-2 max-w-md text-[14px] leading-5 text-[#52525B]">
            Wedding event and venue reservation system across Kathmandu,
            Lalitpur, Pokhara, and Bhaktapur.
          </p>
          <p className="mt-4 tabular-nums text-[14px] leading-5 text-[#52525B]">
            Support Desk: +977 1 4410982 | Kathmandu, Nepal
          </p>
        </div>

        <div className="md:col-span-3">
          <h3 className="font-['DM_Sans',sans-serif] text-[14px] leading-5 font-medium text-[#18181B]">
            Explore Weddings
          </h3>
          <ul className="mt-3 flex flex-col gap-2 text-[14px] leading-5">
            <li>
              <Link
                to="/venues"
                className="transition-colors duration-[180ms] ease-out hover:text-[#18181B] hover:underline"
              >
                Explore Venues
              </Link>
            </li>
            <li>
              <Link
                to="/services"
                className="transition-colors duration-[180ms] ease-out hover:text-[#18181B] hover:underline"
              >
                All Wedding Services
              </Link>
            </li>
            <li>
              <Link
                to="/vendors"
                className="transition-colors duration-[180ms] ease-out hover:text-[#18181B] hover:underline"
              >
                Photographers &amp; Makeup
              </Link>
            </li>
            <li>
              <Link
                to="/dress-rental"
                className="transition-colors duration-[180ms] ease-out hover:text-[#18181B] hover:underline"
              >
                Dress Rental
              </Link>
            </li>
            <li>
              <Link
                to="/packages"
                className="transition-colors duration-[180ms] ease-out hover:text-[#18181B] hover:underline"
              >
                Wedding Packages
              </Link>
            </li>
            <li>
              <Link
                to="/catering"
                className="transition-colors duration-[180ms] ease-out hover:text-[#18181B] hover:underline"
              >
                Catering &amp; Decor
              </Link>
            </li>
            <li>
              <Link
                to="/saait"
                className="transition-colors duration-[180ms] ease-out hover:text-[#18181B] hover:underline"
              >
                Saait 2083 Calendar
              </Link>
            </li>
            <li>
              <Link
                to="/plan"
                className="transition-colors duration-[180ms] ease-out hover:text-[#18181B] hover:underline"
              >
                Budget Planner
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-3">
          <h3 className="font-['DM_Sans',sans-serif] text-[14px] leading-5 font-medium text-[#18181B]">
            Platform &amp; Accounts
          </h3>
          <ul className="mt-3 flex flex-col gap-2 text-[14px] leading-5">
            <li>
              <Link
                to="/join"
                className="transition-colors duration-[180ms] ease-out hover:text-[#18181B] hover:underline"
              >
                List Your Venue / Service
              </Link>
            </li>
            <li>
              <Link
                to="/reviews"
                className="transition-colors duration-[180ms] ease-out hover:text-[#18181B] hover:underline"
              >
                Reviews &amp; Gallery
              </Link>
            </li>
            <li>
              <Link
                to="/login"
                className="transition-colors duration-[180ms] ease-out hover:text-[#18181B] hover:underline"
              >
                Log in
              </Link>
            </li>
            <li>
              <Link
                to="/register"
                className="transition-colors duration-[180ms] ease-out hover:text-[#18181B] hover:underline"
              >
                Client Registration
              </Link>
            </li>
            <li>
              <Link
                to="/about"
                className="transition-colors duration-[180ms] ease-out hover:text-[#18181B] hover:underline"
              >
                About &amp; Access Roles
              </Link>
            </li>
            <li>
              <Link
                to="/terms"
                className="transition-colors duration-[180ms] ease-out hover:text-[#18181B] hover:underline"
              >
                Terms &amp; Conditions
              </Link>
            </li>
            <li>
              <Link
                to="/dashboard"
                className="transition-colors duration-[180ms] ease-out hover:text-[#18181B] hover:underline"
              >
                Reservation Dashboard
              </Link>
            </li>
          </ul>
        </div>
      </Container>

      <Container className="mt-12 flex flex-col gap-2 border-t border-[#DDD4C5] pt-6 text-[14px] leading-5 text-[#52525B] sm:flex-row sm:items-center sm:justify-between">
        <p>Built for transparent Nepali wedding venue reservations.</p>
        <p className="tabular-nums">&copy; {year} Sajilobihe. All rights reserved.</p>
      </Container>
    </footer>
  );
}
