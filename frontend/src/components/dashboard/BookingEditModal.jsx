import { useState } from "react";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import { apiRequest } from "../../utils/api";

export default function BookingEditModal({ booking, onClose, onSaved }) {
  const [eventType, setEventType] = useState(
    booking.event_type || "Wedding & Reception",
  );
  const [eventDate, setEventDate] = useState(booking.event_date_str || "");
  const [shift, setShift] = useState(booking.shift || "evening");
  const [guestCount, setGuestCount] = useState(booking.guest_count || 300);
  const [includeCatering, setIncludeCatering] = useState(
    Boolean(booking.include_catering),
  );
  const [includeDecor, setIncludeDecor] = useState(
    Boolean(booking.include_decor),
  );
  const [notes, setNotes] = useState(booking.notes || "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const data = await apiRequest(`/api/bookings/${booking.id}`, {
        method: "PUT",
        body: JSON.stringify({
          eventType,
          eventDate,
          shift,
          guestCount: Number(guestCount),
          includeCatering,
          includeDecor,
          notes,
        }),
      });
      onSaved(data);
    } catch (err) {
      setError(err.message || "Could not update booking");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-4">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-brand-600 uppercase">
              Edit Booking #{booking.booking_code}
            </p>
            <h2 className="text-lg font-bold text-slate-900">
              {booking.venue_name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6 text-sm">
          {error && <Alert type="error">{error}</Alert>}

          <div>
            <label className="block font-medium text-slate-700">
              Event Type
            </label>
            <select
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
              className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-3 outline-none focus:border-brand-600"
            >
              <option>Wedding &amp; Reception</option>
              <option>Vivaha Mandap Ceremony</option>
              <option>Mehendi &amp; Sangeet</option>
              <option>Bratabandha / Pasni</option>
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-medium text-slate-700">
                Event Date
              </label>
              <input
                type="date"
                required
                min={new Date().toISOString().split("T")[0]}
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-3 outline-none focus:border-brand-600"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700">Shift</label>
              <select
                value={shift}
                onChange={(e) => setShift(e.target.value)}
                className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-3 outline-none focus:border-brand-600"
              >
                <option value="day">Day / Morning</option>
                <option value="evening">Evening</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-medium text-slate-700">
              Guest Count
            </label>
            <input
              type="number"
              min={20}
              max={5000}
              required
              value={guestCount}
              onChange={(e) => setGuestCount(e.target.value)}
              className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-3 outline-none focus:border-brand-600"
            />
          </div>

          <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={includeCatering}
                onChange={(e) => setIncludeCatering(e.target.checked)}
                className="h-4 w-4 accent-brand-600"
              />
              <span>Include Catering Package</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={includeDecor}
                onChange={(e) => setIncludeDecor(e.target.checked)}
                className="h-4 w-4 accent-brand-600"
              />
              <span>Include Mandap &amp; Stage Decor</span>
            </label>
          </div>

          <div>
            <label className="block font-medium text-slate-700">Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 p-2.5 outline-none focus:border-brand-600"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Update Booking"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
