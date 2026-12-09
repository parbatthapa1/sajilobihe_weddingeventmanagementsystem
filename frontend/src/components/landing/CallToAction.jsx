import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";

export default function CallToAction() {
  return (
    <section className="py-16 sm:py-20">
      <Container>
        <div className="rounded-3xl bg-gradient-to-r from-espresso-900 via-[#382519] to-brand-700 px-6 py-12 text-center shadow-lg sm:px-12">
          <h2 className="font-serif text-3xl font-bold text-white sm:text-4xl">
            Ready to reserve your auspicious wedding venue?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-stone-200">
            Create your Sajilobihe account as a Client or Venue Owner to manage
            reservations, calendars, and escrow quotes in one place.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button as={Link} to="/register" variant="light">
              Create an account
            </Button>
            <Button
              as={Link}
              to="/terms"
              variant="outline"
              className="border-white/40 text-white hover:bg-white/10"
            >
              Read Terms &amp; Conditions
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
