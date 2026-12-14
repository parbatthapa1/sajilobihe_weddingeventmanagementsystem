import Container from "../layout/Container";
import Button from "../ui/Button";

const STYLES = [
  "All",
  "Palace Banquets",
  "Lawn & Open Gardens",
  "Heritage Resorts",
  "Luxury Party Palaces",
];

export default function Hero({ filters, onFilterChange, onSearchSubmit, totalVenues }) {
  function handleFormSubmit(e) {
    e.preventDefault();
    if (onSearchSubmit) onSearchSubmit();
  }

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-gradient-to-br from-[#231712] via-[#2f2018] to-[#1a120e] text-white"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(circle at 80% 20%, #d97706 0%, transparent 45%), radial-gradient(circle at 15% 80%, #935315 0%, transparent 40%)",
        }}
      />

      <Container className="relative py-12 sm:py-16 lg:py-20">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-amber-300 uppercase">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              Auspicious Season 2082/83 Booking Live
            </span>

            <h1 className="mt-4 font-serif text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Reserve Nepal&apos;s Finest Banquet &amp; Palace Halls
            </h1>

            <p className="mt-4 text-base leading-relaxed text-stone-300 sm:text-lg">
              100% physically inspected inventories across Kathmandu, Lalitpur,
              Pokhara, and Bhaktapur with real-time Muhurat calendar slots and
              verified transparent NPR pricing.
            </p>
          </div>

          <div className="flex gap-6 rounded-2xl border border-white/10 bg-white/5 px-6 py-4 backdrop-blur-xs">
            <div>
              <p className="font-serif text-3xl font-bold text-amber-300">
                {totalVenues > 0 ? `${totalVenues}+` : "88+"}
              </p>
              <p className="text-xs font-semibold tracking-wider text-stone-300 uppercase">
                Verified Venues
              </p>
            </div>
            <div className="w-px bg-white/15" />
            <div>
              <p className="font-serif text-3xl font-bold text-emerald-300">
                12.4k
              </p>
              <p className="text-xs font-semibold tracking-wider text-stone-300 uppercase">
                Guests Hosted
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Search Card (Matching PDF Figure 1) */}
        <form
          onSubmit={handleFormSubmit}
          className="mt-10 rounded-2xl border border-stone-200 bg-white p-4 text-stone-900 shadow-xl sm:p-5"
        >
          <div className="grid gap-3 md:grid-cols-4">
            <div className="rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5">
              <label
                htmlFor="hero-city"
                className="block text-[11px] font-bold tracking-wider text-stone-500 uppercase"
              >
                Valley District / City
              </label>
              <select
                id="hero-city"
                value={filters.city}
                onChange={(e) => onFilterChange("city", e.target.value)}
                className="mt-1 w-full bg-transparent text-sm font-semibold text-stone-900 outline-none"
              >
                <option value="All">All Districts (Valley &amp; Pokhara)</option>
                <option value="Kathmandu">Kathmandu (Valley Core)</option>
                <option value="Lalitpur">Lalitpur (Patan &amp; Kupondole)</option>
                <option value="Pokhara">Pokhara (Lakeside)</option>
                <option value="Bhaktapur">Bhaktapur</option>
              </select>
            </div>

            <div className="rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5">
              <label
                htmlFor="hero-capacity"
                className="block text-[11px] font-bold tracking-wider text-stone-500 uppercase"
              >
                Guest Count
              </label>
              <select
                id="hero-capacity"
                value={filters.minCapacity}
                onChange={(e) => onFilterChange("minCapacity", e.target.value)}
                className="mt-1 w-full bg-transparent text-sm font-semibold text-stone-900 outline-none"
              >
                <option value="">Any Capacity</option>
                <option value="500">500+ Guests</option>
                <option value="800">800+ Guests (Grand)</option>
                <option value="1000">1,000+ Guests (Royal)</option>
              </select>
            </div>

            <div className="rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5">
              <label
                htmlFor="hero-search"
                className="block text-[11px] font-bold tracking-wider text-stone-500 uppercase"
              >
                Venue or Locality
              </label>
              <input
                id="hero-search"
                type="text"
                placeholder="e.g. Swarnim, Kalashika, Lakeside..."
                value={filters.search}
                onChange={(e) => onFilterChange("search", e.target.value)}
                className="mt-1 w-full bg-transparent text-sm font-semibold text-stone-900 placeholder:font-normal placeholder:text-stone-400 outline-none"
              />
            </div>

            <Button type="submit" className="h-full min-h-14 w-full text-base">
              Find Venues
            </Button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-stone-100 pt-3">
            <span className="text-xs font-semibold text-stone-500">
              Top Styles:
            </span>
            {STYLES.map((style) => {
              const active = filters.style === style;
              return (
                <button
                  key={style}
                  type="button"
                  onClick={() => onFilterChange("style", style)}
                  className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-brand-600 text-white"
                      : "bg-stone-100 text-stone-700 hover:bg-brand-50 hover:text-brand-700"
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
