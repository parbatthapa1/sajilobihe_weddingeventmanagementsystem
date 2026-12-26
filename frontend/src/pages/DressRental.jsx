import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { apiRequest, formatNpr } from "../utils/api";
import { useAuth } from "../context/useAuth";

const DRESS_CATEGORIES = [
  "All",
  "Bride",
  "Groom",
  "Cultural Dress",
  "Party Wear",
];

const TOMORROW_DATE = new Date(Date.now() + 86400000)
  .toISOString()
  .split("T")[0];

export default function DressRental() {
  const { user } = useAuth();
  const isOwnerOrAdmin = user?.role === "owner" || user?.role === "admin";
  const [dresses, setDresses] = useState([]);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("default");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedDress, setSelectedDress] = useState(null);
  const [eventDate, setEventDate] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [bookMsg, setBookMsg] = useState("");
  const [bookErr, setBookErr] = useState("");

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (category !== "All") params.set("category", category);
    if (search.trim()) params.set("search", search.trim());
    if (sort !== "default") params.set("sort", sort);

    apiRequest(`/api/extras/dresses?${params.toString()}`)
      .then((data) => {
        if (active) {
          setDresses(data.dresses || []);
          setError("");
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load dress rentals");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category, search, sort]);

  async function handleReserve(e) {
    e.preventDefault();
    if (!selectedDress) return;
    setBookErr("");
    setBookMsg("");
    setSubmitting(true);
    try {
      const data = await apiRequest(
        `/api/extras/dresses/${selectedDress.id}/book`,
        {
          method: "POST",
          body: JSON.stringify({
            eventDate,
            selectedSize: selectedSize || selectedDress.size,
            notes,
          }),
        },
      );
      setBookMsg(data.message || "Dress rental reserved.");
    } catch (err) {
      setBookErr(err.message || "Could not reserve outfit");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="py-12 sm:py-16">
      <Container>
        <div className="rounded-[10px] border border-[#DDD4C5] bg-white p-6 sm:p-8">
          <h1 className="font-['Newsreader',Georgia,serif] text-[28px] leading-9 font-semibold tracking-[-0.02em] text-[#18181B] sm:text-[40px] sm:leading-[48px]">
            Wedding &amp; Cultural Dress Rental
          </h1>
          <p className="mt-3 max-w-2xl text-[16px] leading-6 text-[#52525B]">
            Rent bridal lehengas, Banarasi sarees, Daura Suruwal, Haku Patasi,
            and reception suits for 3-day event windows with dry cleaning
            included.
          </p>

          <div className="mt-6 flex flex-wrap gap-2 border-t border-[#DDD4C5] pt-6">
            {DRESS_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(cat)}
                  className={`cursor-pointer rounded-[6px] border px-4 py-2 text-[14px] leading-5 transition-colors duration-[180ms] ease-out ${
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
              placeholder="Search lehenga, daura suruwal, sherwani..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-12 rounded-[6px] border border-[#DDD4C5] bg-[#F4EFE6] px-3 text-[16px] text-[#18181B] placeholder:text-[#52525B] outline-none hover:border-[#18181B]"
            />
            <select
              aria-label="Sort outfits"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="h-12 rounded-[6px] border border-[#DDD4C5] bg-[#F4EFE6] px-3 text-[16px] text-[#18181B] outline-none hover:border-[#18181B]"
            >
              <option value="default">Our Picks</option>
              <option value="price_asc">Rental Fee: Low to High</option>
              <option value="price_desc">Rental Fee: High to Low</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="mt-6">
            <Alert type="error">{error}</Alert>
          </div>
        )}

        {loading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-80 rounded-[10px] border border-[#DDD4C5] bg-white p-4"
              />
            ))}
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {dresses.map((dress) => (
              <article
                key={dress.id}
                className="flex flex-col overflow-hidden rounded-[10px] border border-[#DDD4C5] bg-white"
              >
                <div className="aspect-[4/3] overflow-hidden border-b border-[#DDD4C5] bg-[#EAE2D4]">
                  <img
                    src={dress.image_url}
                    alt={dress.name}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-[14px] text-[#52525B]">
                    {dress.category} · {dress.rental_days}-day rental
                  </p>
                  <h2 className="mt-1 font-['Newsreader',Georgia,serif] text-[20px] leading-7 font-semibold text-[#18181B]">
                    {dress.name}
                  </h2>
                  <p className="mt-1 text-[14px] font-medium text-[#18181B]">
                    Size: {dress.size}
                  </p>
                  <p className="mt-2 text-[14px] leading-5 text-[#52525B]">
                    {dress.fabric_note}
                  </p>

                  <div className="mt-auto pt-4">
                    <div className="flex items-end justify-between gap-2 border-t border-[#DDD4C5] pt-4">
                      <div>
                        <p className="tabular-nums text-[20px] font-semibold text-[#18181B]">
                          {formatNpr(dress.price_npr)}
                        </p>
                        <p className="tabular-nums text-[13px] text-[#52525B]">
                          Refundable deposit: {formatNpr(dress.deposit_npr)}
                        </p>
                      </div>
                      {isOwnerOrAdmin ? (
                        <Button
                          as={Link}
                          to="/dashboard"
                          variant="outline"
                          className="min-h-11 px-3 text-[14px]"
                        >
                          Edit Features
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          className="min-h-11 px-3 text-[14px]"
                          onClick={() => {
                            setSelectedDress(dress);
                            setSelectedSize(dress.size);
                            setBookErr("");
                            setBookMsg("");
                          }}
                        >
                          Reserve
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

      {selectedDress && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md overflow-hidden rounded-[10px] border border-[#DDD4C5] bg-white shadow-[0_12px_32px_rgba(24,24,27,0.12)]">
            <div className="flex items-start justify-between gap-4 border-b border-[#DDD4C5] bg-[#F4EFE6] px-6 py-4">
              <div>
                <p className="text-[14px] text-[#52525B]">
                  {selectedDress.category} · {selectedDress.rental_days}-day rental
                </p>
                <h2 className="font-['Newsreader',Georgia,serif] text-[22px] font-semibold text-[#18181B]">
                  {selectedDress.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDress(null)}
                className="min-h-10 cursor-pointer rounded-[6px] border border-[#DDD4C5] bg-white px-3 text-[14px] font-medium"
              >
                Close
              </button>
            </div>

            {!user ? (
              <div className="space-y-4 p-6">
                <p className="text-[15px] text-[#52525B]">
                  Sign in with your account to reserve this outfit rental.
                </p>
                <Button as={Link} to="/login" className="w-full">
                  Log in to Reserve
                </Button>
              </div>
            ) : (
              <form onSubmit={handleReserve} className="space-y-4 p-6">
                {bookErr && <Alert type="error">{bookErr}</Alert>}
                {bookMsg && (
                  <Alert type="success">
                    {bookMsg}{" "}
                    <Link to="/dashboard" className="font-semibold underline">
                      View in Dashboard
                    </Link>
                  </Alert>
                )}

                <div>
                  <label
                    htmlFor="dress-date"
                    className="block text-[14px] font-medium text-[#18181B]"
                  >
                    Pickup / Event Date
                  </label>
                  <input
                    id="dress-date"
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
                    htmlFor="dress-size"
                    className="block text-[14px] font-medium text-[#18181B]"
                  >
                    Preferred Size / Fitting Note
                  </label>
                  <input
                    id="dress-size"
                    type="text"
                    required
                    value={selectedSize}
                    onChange={(e) => setSelectedSize(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-[6px] border border-[#DDD4C5] px-3 text-[14px]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="dress-notes"
                    className="block text-[14px] font-medium text-[#18181B]"
                  >
                    Alteration / Fitting Notes (Optional)
                  </label>
                  <textarea
                    id="dress-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="mt-1.5 w-full rounded-[6px] border border-[#DDD4C5] p-2.5 text-[14px]"
                  />
                </div>

                <Button type="submit" disabled={submitting} className="w-full">
                  {submitting ? "Submitting..." : "Confirm Outfit Reservation"}
                </Button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
