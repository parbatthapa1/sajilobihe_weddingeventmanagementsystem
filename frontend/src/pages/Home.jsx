import { useEffect, useRef, useState } from "react";
import Hero from "../components/landing/Hero";
import Features from "../components/landing/Features";
import HowItWorks from "../components/landing/HowItWorks";
import BookingRules from "../components/landing/BookingRules";
import FaqSection from "../components/landing/FaqSection";
import CallToAction from "../components/landing/CallToAction";
import VenueCard from "../components/landing/VenueCard";
import BookingModal from "../components/landing/BookingModal";
import Container from "../components/layout/Container";
import Alert from "../components/ui/Alert";
import { apiRequest } from "../utils/api";

const AMENITY_CHIPS = [
  "In-house Catering",
  "Parking 200+ Cars",
  "Bridal Suite Included",
  "Centrally AC",
  "Alcohol Permitted",
];

export default function Home() {
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedVenue, setSelectedVenue] = useState(null);
  const [filters, setFilters] = useState({
    city: "All",
    minCapacity: "",
    style: "All",
    amenity: "",
    search: "",
    sort: "popular",
  });

  const venuesSectionRef = useRef(null);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (filters.city && filters.city !== "All") params.set("city", filters.city);
    if (filters.style && filters.style !== "All")
      params.set("style", filters.style);
    if (filters.minCapacity) params.set("minCapacity", filters.minCapacity);
    if (filters.amenity) params.set("amenity", filters.amenity);
    if (filters.search.trim()) params.set("search", filters.search.trim());
    if (filters.sort) params.set("sort", filters.sort);

    apiRequest(`/api/venues?${params.toString()}`)
      .then((data) => {
        if (active) {
          setVenues(data.venues || []);
          setError("");
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load venues");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filters]);

  function handleFilterChange(key, value) {
    setFilters((prev) => ({
      ...prev,
      [key]: key === "amenity" && prev.amenity === value ? "" : value,
    }));
  }

  function handleHeroSearch() {
    venuesSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  const hasActiveFilter =
    filters.city !== "All" ||
    filters.style !== "All" ||
    Boolean(filters.minCapacity) ||
    Boolean(filters.amenity) ||
    Boolean(filters.search);

  return (
    <>
      <Hero
        filters={filters}
        onFilterChange={handleFilterChange}
        onSearchSubmit={handleHeroSearch}
      />

      <Features />

      <section
        id="venues"
        ref={venuesSectionRef}
        className="scroll-mt-16 border-b border-[#DDD4C5] bg-[#F4EFE6] py-16 lg:py-24"
      >
        <Container>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2 className="font-['Newsreader',Georgia,serif] text-[28px] leading-9 font-semibold tracking-[-0.02em] text-[#18181B] sm:text-[40px] sm:leading-[48px]">
                Listed halls across four cities
              </h2>
              <p className="mt-2 tabular-nums text-[16px] leading-6 text-[#52525B]">
                Showing{" "}
                <strong className="font-semibold text-[#18181B]">
                  {venues.length}
                </strong>{" "}
                {venues.length === 1 ? "venue" : "venues"} matching your
                filters.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <label
                htmlFor="venue-sort"
                className="text-[14px] leading-5 font-medium text-[#52525B]"
              >
                Sort by
              </label>
              <select
                id="venue-sort"
                aria-label="Sort venues"
                value={filters.sort}
                onChange={(e) => handleFilterChange("sort", e.target.value)}
                className="h-12 rounded-[6px] border border-[#DDD4C5] bg-white px-3 text-[14px] leading-5 font-medium text-[#18181B] transition-colors duration-[180ms] ease-out hover:border-[#18181B]"
              >
                <option value="popular">Most Popular</option>
                <option value="price_asc">Base Charge: Low to High</option>
                <option value="price_desc">Base Charge: High to Low</option>
                <option value="capacity_desc">Largest Capacity</option>
              </select>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2 border-b border-[#DDD4C5] pb-6">
            {AMENITY_CHIPS.map((chip) => {
              const active = filters.amenity === chip;
              return (
                <button
                  key={chip}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleFilterChange("amenity", chip)}
                  className={`cursor-pointer rounded-[6px] border px-3 py-2 text-[14px] leading-5 transition-colors duration-[180ms] ease-out ${
                    active
                      ? "border-[#B8110A] bg-[#B8110A] font-medium text-white"
                      : "border-[#DDD4C5] bg-white font-normal text-[#18181B] hover:border-[#18181B] hover:bg-[#EAE2D4]"
                  }`}
                >
                  {chip}
                </button>
              );
            })}
            {hasActiveFilter && (
              <button
                type="button"
                onClick={() =>
                  setFilters({
                    city: "All",
                    minCapacity: "",
                    style: "All",
                    amenity: "",
                    search: "",
                    sort: "popular",
                  })
                }
                className="cursor-pointer px-3 py-2 text-[14px] leading-5 font-medium text-[#18181B] underline underline-offset-4 hover:text-[#52525B]"
              >
                Reset filters
              </button>
            )}
          </div>

          {error && (
            <div className="mt-6">
              <Alert type="error">{error}</Alert>
            </div>
          )}

          {loading ? (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-96 rounded-[10px] border border-[#DDD4C5] bg-white p-6"
                />
              ))}
            </div>
          ) : venues.length === 0 ? (
            <div className="mt-8 rounded-[10px] border border-[#DDD4C5] bg-white p-8 text-center">
              <h3 className="font-['Newsreader',Georgia,serif] text-[20px] leading-7 font-semibold text-[#18181B]">
                No venues matched your current filters
              </h3>
              <p className="mt-2 text-[16px] leading-6 text-[#52525B]">
                Try clearing a filter to see all listed venues.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {venues.map((venue) => (
                <VenueCard
                  key={venue.id}
                  venue={venue}
                  onBookClick={setSelectedVenue}
                />
              ))}
            </div>
          )}
        </Container>
      </section>

      <HowItWorks />
      <BookingRules />
      <FaqSection />
      <CallToAction onBrowseVenues={handleHeroSearch} />

      {selectedVenue && (
        <BookingModal
          venue={selectedVenue}
          onClose={() => setSelectedVenue(null)}
        />
      )}
    </>
  );
}
