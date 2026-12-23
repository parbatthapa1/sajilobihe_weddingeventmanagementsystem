import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";

export default function CallToAction({ onBrowseVenues }) {
  return (
    <section className="bg-[#F4EFE6] py-16 lg:py-24">
      <Container>
        <div className="flex flex-col items-start justify-between gap-6 rounded-[10px] border border-[#DDD4C5] bg-white p-6 sm:p-8 lg:flex-row lg:items-center lg:p-12">
          <div className="max-w-xl">
            <h2 className="font-['Newsreader',Georgia,serif] text-[28px] leading-9 font-semibold tracking-[-0.02em] text-[#18181B] sm:text-[40px] sm:leading-[48px]">
              Check open dates for your family wedding
            </h2>
            <p className="mt-3 text-[16px] leading-6 text-[#52525B]">
              Filter by city and guest count above, or create an account to
              save venues and manage a reservation.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {onBrowseVenues ? (
              <Button type="button" onClick={onBrowseVenues}>
                Find available venues
              </Button>
            ) : (
              <Button as={Link} to="/venues">
                Find available venues
              </Button>
            )}
            <Button as={Link} to="/register" variant="outline">
              Create a family account
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
