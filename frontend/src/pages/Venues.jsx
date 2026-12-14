import { useEffect, useState } from "react";
import Container from "../components/layout/Container";
import Alert from "../components/ui/Alert";
import VenueCard from "../components/landing/VenueCard";
import BookingModal from "../components/landing/BookingModal";
import { apiRequest } from "../utils/api";

const CITIES = ["All", "Kathmandu", "Lalitpur", "Pokhara", "Bhaktapur"];
const STYLES = [
  "All",
  "Palace Banquets",
  "Lawn & Open Gardens",
  "Heritage Resorts",
  "Luxury Party Palaces",
];

export default function Venues() {
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedVenue, setSelectedVenue] = useState(null);
  const [filters, setFilters] = useState({
    city: "All",
    style: "All",
    minCapacity: "",
    search: "",
    sort: "popular",
  });

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (filters.city !== "All") params.set("city", filters.city);
    if (filters.style !== "All") params.set("style", filters.style);
    if (filters.minCapacity) params.set("minCapacity", filters.minCapacity);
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
        if (active) setError(err.message || "Could not load venues");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filters]);

  return (
    <section className="bg-[#faf7f2] py-12 sm:py-16">
      <Container>
        <div className="rounded-3xl bg-espresso-900 px-6 py-10 text-white sm:px-10">
          <p className="text-xs font-bold tracking-widest text-amber-300 uppercase">
            Physically Verified Directory
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">
            Explore Wedding Banquet &amp; Palace Halls
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-stone-300">
            Filter verified halls across Nepal by district, style, guest
            capacity, and transparent NPR base charge.
          </p>
        </div>

        <div className="mt-6 grid gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-5">
          <input
            type="search"
            placeholder="Search name or locality..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            className="min-h-11 rounded-lg border border-stone-300 px-3 text-sm outline-none focus:border-brand-600"
          />
          <select
            aria-label="City filter"
            value={filters.city}
            onChange={(e) => setFilters({ ...filters, city: e.target.value })}
            className="min-h-11 rounded-lg border border-stone-300 px-3 text-sm outline-none"
          >
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c === "All" ? "All Cities" : c}
              </option>
            ))}
          </select>
          <select
            aria-label="Style filter"
            value={filters.style}
            onChange={(e) => setFilters({ ...filters, style: e.target.value })}
            className="min-h-11 rounded-lg border border-stone-300 px-3 text-sm outline-none"
          >
            {STYLES.map((s) => (
              <option key={s} value={s}>
                {s === "All" ? "All Styles" : s}
              </option>
            ))}
          </select>
          <select
            aria-label="Minimum capacity filter"
            value={filters.minCapacity}
            onChange={(e) =>
              setFilters({ ...filters, minCapacity: e.target.value })
            }
            className="min-h-11 rounded-lg border border-stone-300 px-3 text-sm outline-none"
          >
            <option value="">Any Capacity</option>
            <option value="500">500+ Guests</option>
            <option value="800">800+ Guests</option>
            <option value="1000">1,000+ Guests</option>
          </select>
          <select
            aria-label="Sort venues"
            value={filters.sort}
            onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
            className="min-h-11 rounded-lg border border-stone-300 px-3 text-sm outline-none"
          >
            <option value="popular">Most Popular</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="capacity_desc">Largest Capacity</option>
          </select>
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
                className="h-96 animate-pulse rounded-2xl border border-stone-200 bg-white"
              />
            ))}
          </div>
        ) : venues.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-10 text-center">
            <p className="font-serif text-xl font-bold text-stone-900">
              No venues matched your filters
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

      {selectedVenue && (
        <BookingModal
          venue={selectedVenue}
          onClose={() => setSelectedVenue(null)}
        />
      )}
    </section>
  );
}
