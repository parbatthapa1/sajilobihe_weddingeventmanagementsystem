import Container from "../layout/Container";
import Button from "../ui/Button";

const STYLES = [
  "All",
  "Palace Banquets",
  "Lawn & Open Gardens",
  "Heritage Resorts",
  "Luxury Party Palaces",
];

export default function Hero({
  filters,
  onFilterChange,
  onSearchSubmit,
  totalVenues,
}) {
  function handleFormSubmit(e) {
    e.preventDefault();
    if (onSearchSubmit) onSearchSubmit();
  }

  return (
    <section id="top" className="border-b border-slate-200 bg-white">
      <Container className="py-10 sm:py-14">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-block rounded-md bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">
              Event &amp; Wedding Venue Management System
            </span>

            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              Book Wedding &amp; Banquet Venues Across Nepal
            </h1>

            <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
              Search verified venues across Kathmandu, Lalitpur, Pokhara, and
              Bhaktapur with live Day and Evening slot availability and clear
              NPR pricing.
            </p>

            <div className="mt-5 inline-flex gap-6 rounded-xl border border-slate-200 bg-slate-50 px-5 py-3">
              <div>
                <p className="text-xl font-bold text-slate-900">
                  {totalVenues > 0 ? totalVenues : 6}
                </p>
                <p className="text-xs font-medium text-slate-500">
                  Listed Venues
                </p>
              </div>
              <div className="w-px bg-slate-200" />
              <div>
                <p className="text-xl font-bold text-brand-600">100%</p>
                <p className="text-xs font-medium text-slate-500">
                  Slot Conflict Free
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              <img
                src="/images/hero-showcase.svg"
                alt="Sajilobihe Mandap Venue Illustration"
                className="h-56 w-full object-cover sm:h-64"
              />
            </div>
          </div>
        </div>

        <form
          onSubmit={handleFormSubmit}
          className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-4"
        >
          <div className="grid gap-3 md:grid-cols-4">
            <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
              <label
                htmlFor="hero-city"
                className="block text-[11px] font-semibold tracking-wider text-slate-500 uppercase"
              >
                City / District
              </label>
              <select
                id="hero-city"
                value={filters.city}
                onChange={(e) => onFilterChange("city", e.target.value)}
                className="mt-1 w-full bg-transparent text-sm font-medium text-slate-900 outline-none"
              >
                <option value="All">All Cities</option>
                <option value="Kathmandu">Kathmandu</option>
                <option value="Lalitpur">Lalitpur</option>
                <option value="Pokhara">Pokhara</option>
                <option value="Bhaktapur">Bhaktapur</option>
              </select>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
              <label
                htmlFor="hero-capacity"
                className="block text-[11px] font-semibold tracking-wider text-slate-500 uppercase"
              >
                Guest Capacity
              </label>
              <select
                id="hero-capacity"
                value={filters.minCapacity}
                onChange={(e) => onFilterChange("minCapacity", e.target.value)}
                className="mt-1 w-full bg-transparent text-sm font-medium text-slate-900 outline-none"
              >
                <option value="">Any Capacity</option>
                <option value="500">500+ Guests</option>
                <option value="800">800+ Guests</option>
                <option value="1000">1,000+ Guests</option>
              </select>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
              <label
                htmlFor="hero-search"
                className="block text-[11px] font-semibold tracking-wider text-slate-500 uppercase"
              >
                Search Venue
              </label>
              <input
                id="hero-search"
                type="text"
                placeholder="e.g. Swarnim, Kalashika, Pokhara..."
                value={filters.search}
                onChange={(e) => onFilterChange("search", e.target.value)}
                className="mt-1 w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 outline-none"
              />
            </div>

            <Button type="submit" className="h-full min-h-12 w-full">
              Find Venues
            </Button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-3">
            <span className="text-xs font-medium text-slate-500">Style:</span>
            {STYLES.map((style) => {
              const active = filters.style === style;
              return (
                <button
                  key={style}
                  type="button"
                  onClick={() => onFilterChange("style", style)}
                  className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "bg-brand-600 text-white"
                      : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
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
