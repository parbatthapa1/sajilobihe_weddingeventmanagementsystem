import { useEffect, useRef, useState } from "react";
import Hero from "../components/landing/Hero";
import Features from "../components/landing/Features";
import HowItWorks from "../components/landing/HowItWorks";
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

  return (
    <>
      <Hero
        filters={filters}
        onFilterChange={handleFilterChange}
        onSearchSubmit={handleHeroSearch}
        totalVenues={venues.length}
      />

      <section
        id="venues"
        ref={venuesSectionRef}
        className="scroll-mt-16 py-12"
      >
        <Container>
          <div className="flex flex-col gap-4 border-b border-slate-200 pb-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {AMENITY_CHIPS.map((chip) => {
                const active = filters.amenity === chip;
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => handleFilterChange("amenity", chip)}
                    className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? "border-brand-600 bg-brand-600 text-white"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
              {(filters.city !== "All" ||
                filters.style !== "All" ||
                filters.minCapacity ||
                filters.amenity ||
                filters.search) && (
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
                  className="cursor-pointer px-2 py-1 text-xs font-medium text-brand-600 underline"
                >
                  Reset filters
                </button>
              )}
            </div>

            <div className="flex items-center gap-3 text-sm">
              <span className="text-xs text-slate-500">
                Showing <strong className="text-slate-900">{venues.length}</strong>{" "}
                venues
              </span>
              <select
                aria-label="Sort venues"
                value={filters.sort}
                onChange={(e) => handleFilterChange("sort", e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 outline-none"
              >
                <option value="popular">Most Popular</option>
                <option value="price_asc">Base Charge: Low to High</option>
                <option value="price_desc">Base Charge: High to Low</option>
                <option value="capacity_desc">Largest Capacity</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="mt-6">
              <Alert type="error">{error}</Alert>
            </div>
          )}

          {loading ? (
            <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-88 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
                />
              ))}
            </div>
          ) : venues.length === 0 ? (
            <div className="mt-8 rounded-xl border border-slate-200 bg-white p-10 text-center">
              <h3 className="text-lg font-bold text-slate-900">
                No venues matched your current filters
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Try clearing a filter to see all listed venues.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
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

      <Features />
      <HowItWorks />
      <CallToAction />

      {selectedVenue && (
        <BookingModal
          venue={selectedVenue}
          onClose={() => setSelectedVenue(null)}
        />
      )}
    </>
  );
}
