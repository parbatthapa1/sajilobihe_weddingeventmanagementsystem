import { useEffect, useState } from "react";
import Card from "../ui/Card";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import { apiRequest, formatNpr } from "../../utils/api";

const EMPTY_FORM = {
  category: "photographer",
  name: "",
  city: "Kathmandu",
  specialty: "",
  experienceYears: 5,
  packagePriceNpr: 35000,
  deliverables: "",
  bio: "",
  contactPhone: "",
  imageUrl:
    "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1000&q=80",
};

const TOMORROW_DATE = new Date(Date.now() + 86400000)
  .toISOString()
  .split("T")[0];

export default function VendorServicesPanel({ user }) {
  const isOwnerOrAdmin = user?.role === "owner" || user?.role === "admin";
  const [vendors, setVendors] = useState([]);
  const [vendorBookings, setVendorBookings] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Owner/Admin Add & Edit Features state
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  // Client inline booking modal state (no page navigation)
  const [bookingVendor, setBookingVendor] = useState(null);
  const [eventDate, setEventDate] = useState(TOMORROW_DATE);
  const [shift, setShift] = useState("day");
  const [venueName, setVenueName] = useState("");
  const [notes, setNotes] = useState("");
  const [bookSubmitting, setBookSubmitting] = useState(false);
  const [bookErr, setBookErr] = useState("");

  async function loadAll() {
    try {
      const [venData, bookData] = await Promise.all([
        apiRequest("/api/vendors"),
        apiRequest("/api/vendors/bookings/list"),
      ]);
      setVendors(venData.vendors || []);
      setVendorBookings(bookData.bookings || []);
      setError("");
    } catch (err) {
      setError(err.message || "Could not load photographers and makeup artists");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest("/api/vendors"),
      apiRequest("/api/vendors/bookings/list"),
    ])
      .then(([venData, bookData]) => {
        if (!active) return;
        setVendors(venData.vendors || []);
        setVendorBookings(bookData.bookings || []);
        setError("");
      })
      .catch((err) => {
        if (active) {
          setError(
            err.message || "Could not load photographers and makeup artists",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function startCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
    setError("");
    setMessage("");
  }

  function startEdit(v) {
    setEditingId(v.id);
    setForm({
      category: v.category,
      name: v.name,
      city: v.city,
      specialty: v.specialty,
      experienceYears: v.experience_years,
      packagePriceNpr: v.package_price_npr,
      deliverables: v.deliverables,
      bio: v.bio || "",
      contactPhone: v.contact_phone || "",
      imageUrl: v.image_url || "",
    });
    setShowForm(true);
    setError("");
    setMessage("");
  }

  async function handleSaveVendor(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      if (editingId) {
        await apiRequest(`/api/vendors/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(form),
        });
        setMessage("Photographer / makeup artist features updated.");
      } else {
        await apiRequest("/api/vendors", {
          method: "POST",
          body: JSON.stringify(form),
        });
        setMessage("Photographer / makeup artist added.");
      }
      setShowForm(false);
      setEditingId(null);
      await loadAll();
    } catch (err) {
      setError(err.message || "Could not save vendor listing");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteVendor(v) {
    if (!window.confirm(`Delete "${v.name}"?`)) return;
    setError("");
    setMessage("");
    try {
      await apiRequest(`/api/vendors/${v.id}`, { method: "DELETE" });
      setMessage(`Deleted "${v.name}".`);
      await loadAll();
    } catch (err) {
      setError(err.message || "Could not delete listing");
    }
  }

  async function handleClientBookSubmit(e) {
    e.preventDefault();
    if (!bookingVendor) return;
    setBookErr("");
    setBookSubmitting(true);
    try {
      const res = await apiRequest(`/api/vendors/${bookingVendor.id}/book`, {
        method: "POST",
        body: JSON.stringify({
          eventDate,
          shift,
          venueName,
          notes,
        }),
      });
      setMessage(
        res.message || `Booking request sent for ${bookingVendor.name}.`,
      );
      setBookingVendor(null);
      await loadAll();
    } catch (err) {
      setBookErr(err.message || "Could not book photographer / makeup artist");
    } finally {
      setBookSubmitting(false);
    }
  }

  async function handleBookingDecision(bookingId, status) {
    setError("");
    setMessage("");
    try {
      await apiRequest(`/api/vendors/bookings/${bookingId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setMessage(`Booking #VB-${bookingId} marked as ${status}.`);
      await loadAll();
    } catch (err) {
      setError(err.message || "Could not update booking status");
    }
  }

  async function handleDeleteBooking(bookingId) {
    if (!window.confirm(`Remove vendor booking #VB-${bookingId}?`)) return;
    setError("");
    setMessage("");
    try {
      await apiRequest(`/api/vendors/bookings/${bookingId}`, {
        method: "DELETE",
      });
      setMessage(`Vendor booking #VB-${bookingId} removed.`);
      await loadAll();
    } catch (err) {
      setError(err.message || "Could not delete booking");
    }
  }

  const visibleVendors =
    categoryFilter === "all"
      ? vendors
      : vendors.filter((v) => v.category === categoryFilter);

  return (
    <div className="mt-5 space-y-5">
      {error && <Alert type="error">{error}</Alert>}
      {message && <Alert type="success">{message}</Alert>}

      {/* Photographers & Makeup Artists Directory shown directly in Dashboard */}
      <Card className="overflow-hidden p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Photographers &amp; Bridal Makeup Artists ({visibleVendors.length})
            </h2>
            <p className="text-xs text-slate-500">
              {isOwnerOrAdmin
                ? "Add, update features, or remove photography studios and bridal makeup artists."
                : "Select a wedding photographer or makeup artist directly here without leaving your dashboard."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "all", label: `All (${vendors.length})` },
              {
                id: "photographer",
                label: `Photographers (${vendors.filter((v) => v.category === "photographer").length})`,
              },
              {
                id: "makeup",
                label: `Makeup (${vendors.filter((v) => v.category === "makeup").length})`,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryFilter(tab.id)}
                className={`cursor-pointer rounded px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  categoryFilter === tab.id
                    ? "bg-[#B8110A] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}

            {isOwnerOrAdmin && (
              <Button
                type="button"
                className="min-h-9 px-3 text-xs"
                onClick={startCreate}
              >
                + Add Photographer / Artist
              </Button>
            )}
          </div>
        </div>

        {isOwnerOrAdmin && showForm && (
          <form
            onSubmit={handleSaveVendor}
            className="space-y-4 border-b border-slate-200 bg-slate-50 p-5"
          >
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm"
                >
                  <option value="photographer">Wedding Photographer</option>
                  <option value="makeup">Bridal Makeup Artist</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Studio / Artist Name
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  City
                </label>
                <select
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm"
                >
                  <option value="Kathmandu">Kathmandu</option>
                  <option value="Lalitpur">Lalitpur</option>
                  <option value="Pokhara">Pokhara</option>
                  <option value="Bhaktapur">Bhaktapur</option>
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-4">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Specialty
                </label>
                <input
                  required
                  value={form.specialty}
                  onChange={(e) =>
                    setForm({ ...form, specialty: e.target.value })
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Package Rate (NPR)
                </label>
                <input
                  type="number"
                  min={1000}
                  required
                  value={form.packagePriceNpr}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      packagePriceNpr: Number(e.target.value),
                    })
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Experience (Years)
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={form.experienceYears}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      experienceYears: Number(e.target.value),
                    })
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Contact Phone
                </label>
                <input
                  value={form.contactPhone}
                  onChange={(e) =>
                    setForm({ ...form, contactPhone: e.target.value })
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Deliverables Included
                </label>
                <input
                  required
                  value={form.deliverables}
                  onChange={(e) =>
                    setForm({ ...form, deliverables: e.target.value })
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Portfolio Photo URL
                </label>
                <input
                  value={form.imageUrl}
                  onChange={(e) =>
                    setForm({ ...form, imageUrl: e.target.value })
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Artist / Studio Features &amp; Bio
              </label>
              <textarea
                rows={2}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                className="min-h-9 px-3 text-xs"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="min-h-9 px-4 text-xs"
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Save Changes"
                    : "Create Listing"}
              </Button>
            </div>
          </form>
        )}

        {loading ? (
          <p className="py-10 text-center text-sm text-slate-500">
            Loading photographers and makeup artists...
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  <th className="px-4 py-3">Artist / Studio</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">City &amp; Experience</th>
                  <th className="px-4 py-3">Included Features</th>
                  <th className="px-4 py-3">Package (NPR)</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleVendors.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={v.image_url}
                          alt={v.name}
                          className="h-10 w-12 shrink-0 rounded object-cover"
                        />
                        <div>
                          <p className="font-semibold text-slate-900">{v.name}</p>
                          <p className="text-xs text-slate-500">{v.specialty}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      {v.category === "photographer"
                        ? "Photographer"
                        : "Makeup Artist"}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-xs text-slate-700">
                      <p>{v.city}</p>
                      <p className="text-slate-500">{v.experience_years} yrs exp</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <p className="max-w-xs truncate">{v.deliverables}</p>
                    </td>
                    <td className="px-4 py-3 tabular-nums text-xs font-semibold text-slate-900">
                      {formatNpr(v.package_price_npr)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1.5">
                        {isOwnerOrAdmin ? (
                          <>
                            <Button
                              type="button"
                              variant="outline"
                              className="min-h-8 px-2.5 text-xs"
                              onClick={() => startEdit(v)}
                            >
                              Edit Features
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              className="min-h-8 border-red-200 px-2.5 text-xs text-red-700 hover:bg-red-50"
                              onClick={() => handleDeleteVendor(v)}
                            >
                              Delete
                            </Button>
                          </>
                        ) : (
                          <Button
                            type="button"
                            className="min-h-8 px-3 text-xs"
                            onClick={() => {
                              setBookingVendor(v);
                              setEventDate(TOMORROW_DATE);
                              setShift("day");
                              setVenueName("");
                              setNotes("");
                              setBookErr("");
                            }}
                          >
                            {v.category === "photographer"
                              ? "Book Photographer"
                              : "Book Makeup"}
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Bookings table for Photo & Makeup */}
      <Card className="overflow-hidden p-0">
        <div className="border-b border-slate-200 px-5 py-4">
          <h3 className="text-base font-bold text-slate-900">
            {isOwnerOrAdmin
              ? `Photographer & Makeup Bookings (${vendorBookings.length})`
              : `My Photographer & Makeup Bookings (${vendorBookings.length})`}
          </h3>
          <p className="text-xs text-slate-500">
            Bookings for wedding photography crews and bridal makeup artists.
          </p>
        </div>

        {!loading && vendorBookings.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No photographer or makeup artist bookings yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  <th className="px-4 py-3">Artist / Studio</th>
                  <th className="px-4 py-3">Service</th>
                  {isOwnerOrAdmin && <th className="px-4 py-3">Client</th>}
                  <th className="px-4 py-3">Date &amp; Shift</th>
                  <th className="px-4 py-3">Package (NPR)</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {vendorBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">
                        {b.vendor_name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {b.venue_name || b.vendor_city}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700 capitalize">
                      {b.vendor_category === "photographer"
                        ? "Photographer"
                        : "Makeup Artist"}
                    </td>
                    {isOwnerOrAdmin && (
                      <td className="px-4 py-3 text-xs text-slate-700">
                        {b.client_name}
                      </td>
                    )}
                    <td className="px-4 py-3 tabular-nums text-xs text-slate-700">
                      {b.event_date_str} ({b.shift})
                    </td>
                    <td className="px-4 py-3 tabular-nums text-xs font-semibold text-slate-900">
                      {formatNpr(b.package_price_npr)}
                    </td>
                    <td className="px-4 py-3 text-xs capitalize text-slate-700">
                      {b.status}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1.5">
                        {isOwnerOrAdmin && b.status === "pending" && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                handleBookingDecision(b.id, "confirmed")
                              }
                              className="cursor-pointer rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleBookingDecision(b.id, "cancelled")
                              }
                              className="cursor-pointer rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                        {(user?.role === "admin" ||
                          (b.user_id === user?.id && b.status !== "confirmed")) && (
                          <button
                            type="button"
                            onClick={() => handleDeleteBooking(b.id)}
                            className="cursor-pointer rounded border border-red-200 bg-red-50 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Client Direct Booking Modal inside Dashboard */}
      {bookingVendor && !isOwnerOrAdmin && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md overflow-hidden rounded-[10px] border border-[#DDD4C5] bg-white shadow-[0_12px_32px_rgba(24,24,27,0.12)]">
            <div className="flex items-start justify-between gap-4 border-b border-[#DDD4C5] bg-[#F4EFE6] px-6 py-4">
              <div>
                <p className="text-[13px] text-[#52525B]">
                  {bookingVendor.category === "photographer"
                    ? "Wedding Photographer"
                    : "Bridal Makeup Artist"}{" "}
                  · {bookingVendor.city}
                </p>
                <h3 className="font-['Newsreader',Georgia,serif] text-[22px] leading-7 font-semibold text-[#18181B]">
                  {bookingVendor.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setBookingVendor(null)}
                className="min-h-9 cursor-pointer rounded-[6px] border border-[#DDD4C5] bg-white px-3 text-xs font-medium text-[#18181B]"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleClientBookSubmit} className="space-y-4 p-6">
              {bookErr && <Alert type="error">{bookErr}</Alert>}

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Event Date
                  </label>
                  <input
                    type="date"
                    required
                    min={TOMORROW_DATE}
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Shift
                  </label>
                  <select
                    value={shift}
                    onChange={(e) => setShift(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  >
                    <option value="day">Day (8:00 AM–3:00 PM)</option>
                    <option value="evening">Evening (4:00 PM–11:00 PM)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Venue / Ceremony Location (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Swarnim Mandap Mahal, Kathmandu"
                  value={venueName}
                  onChange={(e) => setVenueName(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Notes / Requirements
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2.5 text-sm"
                />
              </div>

              <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-sm">
                <span className="text-slate-600">Package Rate</span>
                <span className="tabular-nums font-bold text-slate-900">
                  {formatNpr(bookingVendor.package_price_npr)}
                </span>
              </div>

              <Button
                type="submit"
                disabled={bookSubmitting}
                className="w-full"
              >
                {bookSubmitting
                  ? "Submitting..."
                  : "Confirm Reservation Request"}
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
