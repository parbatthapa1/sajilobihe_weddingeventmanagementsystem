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
          <p className="font-['Newsreader',Georgia,serif] text-[20px] leading-7 font-semibold text-[#18181B]">
            Sajilobihe
          </p>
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
            Venues &amp; Rules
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
                to="/catering"
                className="transition-colors duration-[180ms] ease-out hover:text-[#18181B] hover:underline"
              >
                Catering &amp; Decor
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
                to="/terms"
                className="transition-colors duration-[180ms] ease-out hover:text-[#18181B] hover:underline"
              >
                Terms &amp; Conditions
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-3">
          <h3 className="font-['DM_Sans',sans-serif] text-[14px] leading-5 font-medium text-[#18181B]">
            Accounts
          </h3>
          <ul className="mt-3 flex flex-col gap-2 text-[14px] leading-5">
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
