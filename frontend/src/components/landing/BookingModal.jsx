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
        state: { message: "Please log in to book a wedding venue slot." },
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
        `Reservation ${data.booking.booking_code} submitted. View it in your Dashboard.`,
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-[10px] border border-[#DDD4C5] bg-white shadow-[0_12px_32px_rgba(24,24,27,0.12)]">
        <div className="flex items-start justify-between gap-4 border-b border-[#DDD4C5] bg-[#F4EFE6] px-6 py-4">
          <div>
            <p className="text-[14px] leading-5 text-[#52525B]">
              {venue.city} · {venue.style}
            </p>
            <h2 className="mt-1 font-['Newsreader',Georgia,serif] text-[28px] leading-9 font-semibold text-[#18181B]">
              {venue.name}
            </h2>
            <p className="mt-1 tabular-nums text-[14px] leading-5 text-[#52525B]">
              {venue.address} · Capacity {venue.capacity_min}–{venue.capacity_max} guests
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-12 cursor-pointer rounded-[6px] border border-[#DDD4C5] bg-white px-4 text-[14px] font-medium text-[#18181B] transition-colors duration-[180ms] ease-out hover:border-[#18181B] hover:bg-[#EAE2D4]"
          >
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-6 p-6 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-3">
            <h3 className="text-base font-bold text-slate-900">
              1. Select Date &amp; Shift
            </h3>

            {error && <Alert type="error">{error}</Alert>}
            {success && <Alert type="success">{success}</Alert>}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Event Date
                </label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split("T")[0]}
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-brand-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Session Shift
                </label>
                <select
                  value={shift}
                  onChange={(e) => setShift(e.target.value)}
                  className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-brand-600"
                >
                  <option value="day">Day / Morning (8:00 AM - 3:00 PM)</option>
                  <option value="evening">
                    Evening (4:00 PM - 11:00 PM)
                  </option>
                </select>
              </div>
            </div>

            {isSlotTaken && (
              <Alert type="error">
                This date and shift is already booked or pending. Choose another
                date or shift.
              </Alert>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Event Type
                </label>
                <select
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-brand-600"
                >
                  <option>Wedding &amp; Reception</option>
                  <option>Vivaha Mandap Ceremony</option>
                  <option>Mehendi &amp; Sangeet</option>
                  <option>Bratabandha / Pasni</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Estimated Guests (Max {venue.capacity_max})
                </label>
                <input
                  type="number"
                  min={20}
                  max={venue.capacity_max}
                  value={guestCount}
                  onChange={(e) => setGuestCount(e.target.value)}
                  className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-brand-600"
                />
              </div>
            </div>

            <div className="space-y-2 rounded-[6px] border border-[#DDD4C5] bg-[#F4EFE6] p-4">
              <p className="text-[14px] leading-5 font-medium text-[#18181B]">
                Optional packages
              </p>
              <label className="flex cursor-pointer items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2 text-slate-800">
                  <input
                    type="checkbox"
                    checked={includeCatering}
                    onChange={(e) => setIncludeCatering(e.target.checked)}
                    className="h-4 w-4 accent-brand-600"
                  />
                  {venue.catering_style}
                </span>
                <span className="font-semibold text-slate-700">
                  {formatNpr(venue.price_per_plate_npr)} / plate
                </span>
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2 text-slate-800">
                  <input
                    type="checkbox"
                    checked={includeDecor}
                    onChange={(e) => setIncludeDecor(e.target.checked)}
                    className="h-4 w-4 accent-brand-600"
                  />
                  Mandap &amp; Stage Decor Package
                </span>
                <span className="font-semibold text-slate-700">
                  {formatNpr(DECOR_FEE)}
                </span>
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Special Notes
              </label>
              <textarea
                rows={2}
                placeholder="Any catering or seating preferences..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 p-2.5 text-sm outline-none focus:border-brand-600"
              />
            </div>

            {bookedSlots.length > 0 && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                <p className="text-xs font-semibold text-amber-900">
                  Upcoming Booked / Pending Slots:
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {bookedSlots.slice(0, 8).map((slot, idx) => (
                    <span
                      key={`${slot.event_date}-${slot.shift}-${idx}`}
                      className="rounded border border-amber-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700"
                    >
                      {slot.event_date} ({slot.shift}) - {slot.status}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col rounded-xl border border-slate-200 bg-slate-50 p-5 lg:col-span-2">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Tariff &amp; Tax Summary
              </h3>
              <span className="text-xs text-slate-500">NPR</span>
            </div>

            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between text-slate-700">
                <span>
                  Base Hall ({shift === "evening" ? "Evening" : "Day"})
                </span>
                <span className="font-semibold text-slate-900">
                  {formatNpr(baseCost)}
                </span>
              </div>

              <div className="flex justify-between text-slate-700">
                <span>Catering ({safeGuests} guests)</span>
                <span className="font-semibold text-slate-900">
                  {formatNpr(cateringCost)}
                </span>
              </div>

              <div className="flex justify-between text-slate-700">
                <span>Mandap &amp; Stage Decor</span>
                <span className="font-semibold text-slate-900">
                  {formatNpr(decorCost)}
                </span>
              </div>

              <div className="flex justify-between text-slate-700">
                <span>Government VAT (13%)</span>
                <span className="font-semibold text-slate-900">
                  {formatNpr(vat)}
                </span>
              </div>

              <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-bold text-slate-900">
                <span>Gross Total</span>
                <span>{formatNpr(grossTotal)}</span>
              </div>
            </div>

            <div className="mt-4 rounded-lg border border-brand-200 bg-brand-50 p-3.5">
              <div className="flex items-center justify-between text-xs font-semibold text-brand-700">
                <span>20% Advance Deposit</span>
                <span>Escrow Lock</span>
              </div>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {formatNpr(advanceRequired)}
              </p>
              <p className="mt-1 text-[11px] text-slate-600">
                Remaining 80% ({formatNpr(remainingBalance)}) due 7 days before
                event
              </p>
            </div>

            <Button
              type="submit"
              disabled={submitting || isSlotTaken}
              className="mt-4 w-full"
            >
              {submitting
                ? "Submitting..."
                : user
                  ? "Confirm Slot Request"
                  : "Log in to Book Slot"}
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
          </div>
        </form>
      </div>
    </div>
  );
}
