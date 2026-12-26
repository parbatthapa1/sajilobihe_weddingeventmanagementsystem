import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { apiRequest, formatNpr } from "../utils/api";
import { useAuth } from "../context/useAuth";

const HUB_SHORTCUTS = [
  {
    title: "Wedding Venues",
    desc: "Palace halls, heritage courtyards, and lakeside lawns across 4 cities.",
    to: "/venues",
  },
  {
    title: "Photographers & Makeup",
    desc: "6 documentary wedding studios & 6 bridal makeup artists.",
    to: "/vendors",
  },
  {
    title: "Dress Rental",
    desc: "Bridal lehengas, Daura Suruwal, Haku Patasi & sherwanis on 3-day rent.",
    to: "/dress-rental",
  },
  {
    title: "Catering & Decor",
    desc: "Nepali Bhoj buffets, Samay Baji, and mandap stage decor rates.",
    to: "/catering",
  },
  {
    title: "Ready-Made Packages",
    desc: "All-in-one Engagement, Temple, Banquet, and Destination bundles.",
    to: "/packages",
  },
  {
    title: "Saait 2083 Calendar",
    desc: "BS & AD auspicious lagan dates paired with open hall availability.",
    to: "/saait",
  },
  {
    title: "Wedding Budget Planner",
    desc: "Multi-function NPR estimator covering venue, catering, artists & VAT.",
    to: "/plan",
  },
  {
    title: "List Your Business",
    desc: "Submit your venue, studio, catering, or rental boutique for onboarding.",
    to: "/join",
  },
];

const EXTRA_CATEGORIES = [
  "All",
  "Music & Entertainment",
  "Rituals & Pandit",
  "Transport & Doli",
  "Decoration & Lighting",
  "Print Press & E-Invites",
  "Cards & Gifts",
  "Accommodation & Guest Help",
];

const TOMORROW_DATE = new Date(Date.now() + 86400000)
  .toISOString()
  .split("T")[0];

export default function Services() {
  const { user } = useAuth();
  const isOwnerOrAdmin = user?.role === "owner" || user?.role === "admin";
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("All");
  const [city, setCity] = useState("All");
  const [search, setSearch] = useState("");

  const [selectedService, setSelectedService] = useState(null);
  const [eventDate, setEventDate] = useState("");
  const [venueName, setVenueName] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [bookingMsg, setBookingMsg] = useState("");
  const [bookingErr, setBookingErr] = useState("");

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (category !== "All") params.set("category", category);
    if (city !== "All") params.set("city", city);
    if (search.trim()) params.set("search", search.trim());

    apiRequest(`/api/extras/services?${params.toString()}`)
      .then((data) => {
        if (active) {
          setServices(data.services || []);
          setError("");
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load wedding services");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category, city, search]);

  async function handleBookService(e) {
    e.preventDefault();
    if (!selectedService) return;
    setBookingErr("");
    setBookingMsg("");
    setSubmitting(true);
    try {
      const data = await apiRequest(
        `/api/extras/services/${selectedService.id}/book`,
        {
          method: "POST",
          body: JSON.stringify({ eventDate, venueName, notes }),
        },
      );
      setBookingMsg(data.message || "Service inquiry submitted.");
    } catch (err) {
      setBookingErr(err.message || "Could not submit booking");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="py-12 sm:py-16">
      <Container>
        <div className="rounded-[10px] border border-[#DDD4C5] bg-white p-6 sm:p-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="font-['Newsreader',Georgia,serif] text-[28px] leading-9 font-semibold tracking-[-0.02em] text-[#18181B] sm:text-[40px] sm:leading-[48px]">
                All Wedding Services &amp; Planning Tools
              </h1>
              <p className="mt-3 text-[16px] leading-6 text-[#52525B]">
                Every service you need for a Nepali wedding—venues, photography,
                bridal makeup, attire rental, panche baja folk music, pandit
                rituals, invitations, and budget planning—in one place.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button as={Link} to="/plan">
                Estimate Wedding Budget
              </Button>
              <Button as={Link} to="/join" variant="outline">
                List Your Service
              </Button>
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {HUB_SHORTCUTS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="flex flex-col justify-between rounded-[6px] border border-[#DDD4C5] bg-[#F4EFE6] p-4 transition-colors duration-[180ms] ease-out hover:border-[#18181B] hover:bg-white"
              >
                <div>
                  <h2 className="font-['Newsreader',Georgia,serif] text-[18px] leading-6 font-semibold text-[#18181B]">
                    {item.title}
                  </h2>
                  <p className="mt-1.5 text-[14px] leading-5 text-[#52525B]">
                    {item.desc}
                  </p>
                </div>
                <span className="mt-3 text-[14px] font-medium text-[#B8110A]">
                  Open section &rarr;
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-10 rounded-[10px] border border-[#DDD4C5] bg-white p-6">
          <h2 className="font-['Newsreader',Georgia,serif] text-[24px] leading-8 font-semibold text-[#18181B]">
            Music, Rituals, Transport, Invitations &amp; Guest Services
          </h2>
          <p className="mt-1 text-[14px] leading-5 text-[#52525B]">
            Filter and book verified wedding specialists directly with transparent NPR quotes.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {EXTRA_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(cat)}
                  className={`cursor-pointer rounded-[6px] border px-3 py-2 text-[14px] leading-5 transition-colors duration-[180ms] ease-out ${
                    active
                      ? "border-[#B8110A] bg-[#B8110A] font-medium text-white"
                      : "border-[#DDD4C5] bg-[#F4EFE6] text-[#18181B] hover:border-[#18181B]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              placeholder="Search panche baja, pandit, doli, cards..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-12 rounded-[6px] border border-[#DDD4C5] bg-[#F4EFE6] px-3 text-[16px] text-[#18181B] placeholder:text-[#52525B] outline-none hover:border-[#18181B]"
            />
            <select
              aria-label="Filter services by city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="h-12 rounded-[6px] border border-[#DDD4C5] bg-[#F4EFE6] px-3 text-[16px] text-[#18181B] outline-none hover:border-[#18181B]"
            >
              <option value="All">All Cities</option>
              <option value="Kathmandu">Kathmandu</option>
              <option value="Lalitpur">Lalitpur</option>
              <option value="Pokhara">Pokhara</option>
              <option value="Bhaktapur">Bhaktapur</option>
            </select>
          </div>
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
                className="h-80 rounded-[10px] border border-[#DDD4C5] bg-white p-6"
              />
            ))}
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.map((svc) => (
              <article
                key={svc.id}
                className="flex flex-col overflow-hidden rounded-[10px] border border-[#DDD4C5] bg-white"
              >
                <div className="aspect-[16/10] overflow-hidden border-b border-[#DDD4C5] bg-[#EAE2D4]">
                  <img
                    src={svc.image_url}
                    alt={svc.name}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-[14px] leading-5 text-[#52525B]">
                    {svc.category} · {svc.city}
                  </p>
                  <h3 className="mt-1 font-['Newsreader',Georgia,serif] text-[20px] leading-7 font-semibold text-[#18181B]">
                    {svc.name}
                  </h3>
                  <p className="mt-2 text-[14px] leading-5 text-[#52525B]">
                    {svc.summary}
                  </p>
                  <div className="mt-auto pt-4">
                    <div className="flex items-end justify-between gap-3 border-t border-[#DDD4C5] pt-4">
                      <div>
                        <p className="tabular-nums text-[20px] leading-7 font-semibold text-[#18181B]">
                          {formatNpr(svc.price_npr)}
                        </p>
                        <p className="text-[14px] text-[#52525B]">
                          {svc.unit_label}
                        </p>
                      </div>
                      {isOwnerOrAdmin ? (
                        <Button
                          as={Link}
                          to="/dashboard"
                          variant="outline"
                          className="min-h-11 px-4 text-[14px]"
                        >
                          Edit in Dashboard
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          className="min-h-11 px-4 text-[14px]"
                          onClick={() => {
                            setSelectedService(svc);
                            setBookingErr("");
                            setBookingMsg("");
                          }}
                        >
                          Request Booking
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </Container>

      {selectedService && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md overflow-hidden rounded-[10px] border border-[#DDD4C5] bg-white shadow-[0_12px_32px_rgba(24,24,27,0.12)]">
            <div className="flex items-start justify-between gap-4 border-b border-[#DDD4C5] bg-[#F4EFE6] px-6 py-4">
              <div>
                <p className="text-[14px] text-[#52525B]">
                  {selectedService.category} · {selectedService.city}
                </p>
                <h2 className="font-['Newsreader',Georgia,serif] text-[22px] font-semibold text-[#18181B]">
                  {selectedService.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                className="min-h-10 cursor-pointer rounded-[6px] border border-[#DDD4C5] bg-white px-3 text-[14px] font-medium"
              >
                Close
              </button>
            </div>

            {!user ? (
              <div className="space-y-4 p-6">
                <p className="text-[15px] text-[#52525B]">
                  Sign in with your account to reserve {selectedService.name}.
                </p>
                <Button as={Link} to="/login" className="w-full">
                  Log in to Book
                </Button>
              </div>
            ) : (
              <form onSubmit={handleBookService} className="space-y-4 p-6">
                {bookingErr && <Alert type="error">{bookingErr}</Alert>}
                {bookingMsg && (
                  <Alert type="success">
                    {bookingMsg}{" "}
                    <Link to="/dashboard" className="font-semibold underline">
                      Open Dashboard
                    </Link>
                  </Alert>
                )}
                <div>
                  <label
                    htmlFor="svc-date"
                    className="block text-[14px] font-medium text-[#18181B]"
                  >
                    Event Date
                  </label>
                  <input
                    id="svc-date"
                    type="date"
                    required
                    min={TOMORROW_DATE}
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-[6px] border border-[#DDD4C5] px-3 text-[14px]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="svc-venue"
                    className="block text-[14px] font-medium text-[#18181B]"
                  >
                    Venue / Ceremony Location
                  </label>
                  <input
                    id="svc-venue"
                    type="text"
                    placeholder="e.g. Kalashika Pratima Durbar, Lalitpur"
                    value={venueName}
                    onChange={(e) => setVenueName(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-[6px] border border-[#DDD4C5] px-3 text-[14px]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="svc-notes"
                    className="block text-[14px] font-medium text-[#18181B]"
                  >
                    Requirements / Notes
                  </label>
                  <textarea
                    id="svc-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="mt-1.5 w-full rounded-[6px] border border-[#DDD4C5] p-2.5 text-[14px]"
                  />
                </div>
                <Button type="submit" disabled={submitting} className="w-full">
                  {submitting ? "Submitting..." : "Submit Service Request"}
                </Button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
