import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import { apiRequest, formatNpr } from "../../utils/api";
import { useAuth } from "../../context/useAuth";

const DECOR_FEE = 65000;
const VAT_RATE = 0.13;
const ADVANCE_RATE = 0.2;

function getDefaultDate() {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return d.toISOString().split("T")[0];
}

export default function BookingModal({ venue, onClose }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [bookedSlots, setBookedSlots] = useState([]);
  const [eventDate, setEventDate] = useState(getDefaultDate());
  const [shift, setShift] = useState("evening");
  const [eventType, setEventType] = useState("Wedding & Reception");
  const [guestCount, setGuestCount] = useState(venue.capacity_min || 500);
  const [includeCatering, setIncludeCatering] = useState(true);
  const [includeDecor, setIncludeDecor] = useState(true);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest(`/api/venues/${venue.id}`)
      .then((data) => {
        if (active) setBookedSlots(data.bookedSlots || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [venue.id]);

  const isSlotTaken = bookedSlots.some(
    (s) => s.event_date === eventDate && s.shift === shift,
  );

  const safeGuests = Math.max(20, Number(guestCount) || 0);
  const baseCost = Number(venue.base_price_npr);
  const cateringCost = includeCatering
    ? safeGuests * Number(venue.price_per_plate_npr)
    : 0;
  const decorCost = includeDecor ? DECOR_FEE : 0;
  const subtotal = baseCost + cateringCost + decorCost;
  const vat = Math.round(subtotal * VAT_RATE);
  const grossTotal = subtotal + vat;
  const advanceRequired = Math.round(grossTotal * ADVANCE_RATE);
  const remainingBalance = grossTotal - advanceRequired;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!user) {
      navigate("/login", {
        state: { message: "Please log in to lock a wedding venue slot." },
      });
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiRequest("/api/bookings", {
        method: "POST",
        body: JSON.stringify({
          venueId: venue.id,
          eventType,
          eventDate,
          shift,
          guestCount: safeGuests,
          includeCatering,
          includeDecor,
          notes,
        }),
      });
      setSuccess(
        `Reservation ${data.booking.booking_code} submitted! View it in your Dashboard.`,
      );
      setBookedSlots((prev) => [
        ...prev,
        { event_date: eventDate, shift, status: "pending" },
      ]);
    } catch (err) {
      setError(err.message || "Could not create booking");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-stone-200 bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-stone-200 bg-[#faf7f2] px-6 py-4">
          <div>
            <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
              ✓ {venue.badge}
            </span>
            <h2 className="mt-1 font-serif text-2xl font-bold text-stone-900">
              {venue.name}
            </h2>
            <p className="text-xs text-stone-600">
              📍 {venue.address} · Capacity {venue.capacity_min}–
              {venue.capacity_max} guests
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg px-3 py-1.5 text-sm font-semibold text-stone-600 hover:bg-stone-200"
          >
            ✕ Close
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid gap-6 p-6 lg:grid-cols-5"
        >
          {/* Left: Slot & Event Configuration */}
          <div className="space-y-4 lg:col-span-3">
            <h3 className="font-serif text-lg font-bold text-stone-900">
              1. Select Muhurat Date &amp; Shift
            </h3>

            {error && <Alert type="error">{error}</Alert>}
            {success && <Alert type="success">{success}</Alert>}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-stone-700">
                  Event Date
                </label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split("T")[0]}
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="mt-1.5 min-h-11 w-full rounded-lg border border-stone-300 px-3 text-sm outline-none focus:border-brand-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700">
                  Session Shift
                </label>
                <select
                  value={shift}
                  onChange={(e) => setShift(e.target.value)}
                  className="mt-1.5 min-h-11 w-full rounded-lg border border-stone-300 px-3 text-sm outline-none focus:border-brand-600"
                >
                  <option value="day">Day / Morning (8:00 AM – 3:00 PM)</option>
                  <option value="evening">
                    Evening Vivaha (4:00 PM – 11:00 PM)
                  </option>
                </select>
              </div>
            </div>

            {isSlotTaken && (
              <Alert type="error">
                This date and shift is already locked/pending. Please choose
                another date or shift.
              </Alert>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-stone-700">
                  Event Type
                </label>
                <select
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  className="mt-1.5 min-h-11 w-full rounded-lg border border-stone-300 px-3 text-sm outline-none focus:border-brand-600"
                >
                  <option>Wedding &amp; Reception</option>
                  <option>Vivaha Mandap Ceremony</option>
                  <option>Mehendi &amp; Sangeet</option>
                  <option>Bratabandha / Pasni</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700">
                  Estimated Guests (Max {venue.capacity_max})
                </label>
                <input
                  type="number"
                  min={20}
                  max={venue.capacity_max}
                  value={guestCount}
                  onChange={(e) => setGuestCount(e.target.value)}
                  className="mt-1.5 min-h-11 w-full rounded-lg border border-stone-300 px-3 text-sm outline-none focus:border-brand-600"
                />
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-stone-200 bg-stone-50 p-4">
              <p className="text-xs font-bold tracking-wider text-stone-500 uppercase">
                Optional Venue Packages
              </p>
              <label className="flex cursor-pointer items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2 text-stone-800">
                  <input
                    type="checkbox"
                    checked={includeCatering}
                    onChange={(e) => setIncludeCatering(e.target.checked)}
                    className="h-4 w-4 accent-brand-600"
                  />
                  {venue.catering_style}
                </span>
                <span className="font-semibold text-stone-700">
                  {formatNpr(venue.price_per_plate_npr)} / plate
                </span>
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2 text-stone-800">
                  <input
                    type="checkbox"
                    checked={includeDecor}
                    onChange={(e) => setIncludeDecor(e.target.checked)}
                    className="h-4 w-4 accent-brand-600"
                  />
                  Mandap &amp; Stage Decor Package
                </span>
                <span className="font-semibold text-stone-700">
                  {formatNpr(DECOR_FEE)}
                </span>
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700">
                Special Notes for Venue Liaison
              </label>
              <textarea
                rows={2}
                placeholder="e.g. Pure Veg Samay Baji counter, Barat welcome band..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-stone-300 p-3 text-sm outline-none focus:border-brand-600"
              />
            </div>

            {bookedSlots.length > 0 && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
                <p className="text-xs font-bold text-amber-900">
                  Upcoming Locked / Pending Slots for this Venue:
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {bookedSlots.slice(0, 8).map((slot, idx) => (
                    <span
                      key={`${slot.event_date}-${slot.shift}-${idx}`}
                      className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-stone-700 ring-1 ring-amber-200"
                    >
                      {slot.event_date} ({slot.shift}) · {slot.status}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Tariff & Tax Statement (Matching PDF Figure 2) */}
          <div className="flex flex-col rounded-2xl border border-stone-200 bg-[#faf7f2] p-5 lg:col-span-2">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold text-stone-900">
                Tariff &amp; Tax Statement
              </h3>
              <span className="text-[11px] font-semibold text-stone-500">
                Rates in NPR
              </span>
            </div>

            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-stone-700">
                <span>
                  Base Hall Rental ({shift === "evening" ? "Evening" : "Day"})
                </span>
                <span className="font-semibold text-stone-900">
                  {formatNpr(baseCost)}
                </span>
              </div>

              <div className="flex justify-between text-stone-700">
                <span>Catering ({safeGuests} guests)</span>
                <span className="font-semibold text-stone-900">
                  {formatNpr(cateringCost)}
                </span>
              </div>

              <div className="flex justify-between text-stone-700">
                <span>Mandap &amp; Stage Decor</span>
                <span className="font-semibold text-stone-900">
                  {formatNpr(decorCost)}
                </span>
              </div>

              <div className="flex justify-between text-stone-700">
                <span>Generator, Audio &amp; Crew</span>
                <span className="font-semibold text-emerald-700">FREE</span>
              </div>

              <div className="flex justify-between text-stone-700">
                <span>Government VAT (13%)</span>
                <span className="font-semibold text-stone-900">
                  {formatNpr(vat)}
                </span>
              </div>

              <div className="flex justify-between border-t border-stone-300 pt-3 text-base font-bold text-stone-900">
                <span>Subtotal Gross Commitment</span>
                <span>{formatNpr(grossTotal)}</span>
              </div>
            </div>

            <div className="mt-4 rounded-xl bg-espresso-900 p-4 text-white">
              <div className="flex items-center justify-between text-xs text-amber-300">
                <span className="font-bold uppercase">
                  Required to Lock Slot
                </span>
                <span className="rounded bg-amber-500/20 px-2 py-0.5 font-semibold">
                  20% Advance
                </span>
              </div>
              <p className="mt-1 font-serif text-2xl font-bold text-white">
                {formatNpr(advanceRequired)}
              </p>
              <p className="mt-1 text-[11px] text-stone-300">
                Remaining 80% ({formatNpr(remainingBalance)}) due 7 days prior
                to event
              </p>
            </div>

            <Button
              type="submit"
              disabled={submitting || isSlotTaken}
              className="mt-4 w-full"
            >
              {submitting
                ? "Locking Slot..."
                : user
                  ? "🔒 Lock Slot with 20% Advance"
                  : "Log in to Lock Slot"}
            </Button>

            {success && (
              <Button
                type="button"
                variant="outline"
                className="mt-2 w-full"
                onClick={() => navigate("/dashboard")}
              >
                Go to Dashboard
              </Button>
            )}

            <div className="mt-4 border-t border-stone-200 pt-3 text-center">
              <p className="text-[10px] font-bold tracking-wider text-stone-500 uppercase">
                Supported Nepali Payment Rails
              </p>
              <div className="mt-2 flex flex-wrap justify-center gap-1.5 text-[11px] font-semibold text-stone-600">
                {["connectIPS", "eSewa", "Khalti", "Fonepay QR"].map((rail) => (
                  <span
                    key={rail}
                    className="rounded border border-stone-200 bg-white px-2 py-0.5"
                  >
                    {rail}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
