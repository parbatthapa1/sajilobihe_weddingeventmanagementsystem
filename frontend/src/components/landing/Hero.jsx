import Container from "../layout/Container";
import Button from "../ui/Button";

const STYLES = [
  "All",
  "Palace Banquets",
  "Lawn & Open Gardens",
  "Heritage Resorts",
  "Luxury Party Palaces",
];

const FEATURED_VENUE_PHOTO =
  "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80";

export default function Hero({
  filters,
  onFilterChange,
  onSearchSubmit,
}) {
  function handleFormSubmit(e) {
    e.preventDefault();
    if (onSearchSubmit) onSearchSubmit();
  }

  return (
    <section
      id="top"
      className="border-b border-[#DDD4C5] bg-[#F4EFE6] py-12 sm:py-16 lg:py-24"
    >
      <Container>
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <h1 className="font-['Newsreader',Georgia,serif] text-[40px] leading-[48px] font-semibold tracking-[-0.025em] text-[#18181B] lg:text-[56px] lg:leading-[60px]">
              Reserve Nepali wedding halls with upfront NPR pricing.
            </h1>

            <p className="mt-4 max-w-xl text-[16px] leading-6 text-[#52525B] sm:text-[20px] sm:leading-7">
              Check real guest capacities, per-plate rates, parking, and open
              Day or Evening shifts across Kathmandu, Lalitpur, Pokhara, and
              Bhaktapur before you schedule a venue visit.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button type="button" onClick={onSearchSubmit}>
                Find available venues
              </Button>
              <a
                href="#booking-rules"
                className="inline-flex min-h-12 items-center rounded-[6px] px-2 text-[16px] leading-6 font-medium text-[#18181B] underline underline-offset-4 transition-colors duration-[180ms] ease-out hover:text-[#52525B]"
              >
                Read booking rules
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <figure className="overflow-hidden rounded-[10px] border border-[#DDD4C5] bg-white p-3">
              <div className="aspect-[16/10] overflow-hidden rounded-[6px] bg-[#EAE2D4]">
                <img
                  src={FEATURED_VENUE_PHOTO}
                  alt="Swarnim Mandap Mahal banquet interior arranged for a Kathmandu wedding reception"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="mt-3 flex flex-col gap-1 px-1 text-[14px] leading-5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                <span className="font-medium text-[#18181B]">
                  Swarnim Mandap Mahal, Kathmandu
                </span>
                <span className="tabular-nums text-[#52525B]">
                  800–1,500 guests · Base NPR 185,000 · NPR 1,450 / plate
                </span>
              </figcaption>
            </figure>
          </div>
        </div>

        <form
          onSubmit={handleFormSubmit}
          aria-label="Filter wedding venues"
          className="mt-12 rounded-[10px] border border-[#DDD4C5] bg-white p-4 sm:p-6"
        >
          <div className="grid gap-4 md:grid-cols-4 md:items-end">
            <div>
              <label
                htmlFor="hero-city"
                className="block text-[14px] leading-5 font-medium text-[#52525B]"
              >
                City or district
              </label>
              <select
                id="hero-city"
                value={filters.city}
                onChange={(e) => onFilterChange("city", e.target.value)}
                className="mt-2 h-12 w-full rounded-[6px] border border-[#DDD4C5] bg-[#F4EFE6] px-3 text-[16px] leading-6 text-[#18181B] transition-colors duration-[180ms] ease-out hover:border-[#18181B]"
              >
                <option value="All">All Cities</option>
                <option value="Kathmandu">Kathmandu</option>
                <option value="Lalitpur">Lalitpur</option>
                <option value="Pokhara">Pokhara</option>
                <option value="Bhaktapur">Bhaktapur</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="hero-capacity"
                className="block text-[14px] leading-5 font-medium text-[#52525B]"
              >
                Minimum guests
              </label>
              <select
                id="hero-capacity"
                value={filters.minCapacity}
                onChange={(e) => onFilterChange("minCapacity", e.target.value)}
                className="mt-2 h-12 w-full rounded-[6px] border border-[#DDD4C5] bg-[#F4EFE6] px-3 text-[16px] leading-6 text-[#18181B] tabular-nums transition-colors duration-[180ms] ease-out hover:border-[#18181B]"
              >
                <option value="">Any guest count</option>
                <option value="300">300+ guests</option>
                <option value="500">500+ guests</option>
                <option value="800">800+ guests</option>
                <option value="1000">1,000+ guests</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="hero-search"
                className="block text-[14px] leading-5 font-medium text-[#52525B]"
              >
                Search hall or area
              </label>
              <input
                id="hero-search"
                type="text"
                placeholder="Swarnim, Pokhara, Durbar..."
                value={filters.search}
                onChange={(e) => onFilterChange("search", e.target.value)}
                className="mt-2 h-12 w-full rounded-[6px] border border-[#DDD4C5] bg-[#F4EFE6] px-3 text-[16px] leading-6 text-[#18181B] placeholder:text-[#52525B] transition-colors duration-[180ms] ease-out hover:border-[#18181B]"
              />
            </div>

            <Button type="submit" className="w-full">
              Search venues
            </Button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#DDD4C5] pt-4">
            <span className="mr-2 text-[14px] leading-5 font-medium text-[#52525B]">
              Hall style:
            </span>
            {STYLES.map((style) => {
              const active = filters.style === style;
              return (
                <button
                  key={style}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onFilterChange("style", style)}
                  className={`cursor-pointer rounded-[6px] border px-3 py-2 text-[14px] leading-5 transition-colors duration-[180ms] ease-out ${
                    active
                      ? "border-[#B8110A] bg-[#B8110A] font-medium text-white"
                      : "border-[#DDD4C5] bg-white font-normal text-[#18181B] hover:border-[#18181B] hover:bg-[#EAE2D4]"
                  }`}
                >
                  {style === "All" ? "All Styles" : style}
                </button>
              );
            })}
          </div>
        </form>
      </Container>
    </section>
  );
}
