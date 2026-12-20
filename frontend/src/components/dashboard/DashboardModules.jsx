import { useState } from "react";
import Card from "../ui/Card";
import Button from "../ui/Button";
import { formatNpr } from "../../utils/api";

export function CategoriesPanel({ venues = [], onFilterByStyle }) {
  const grouped = venues.reduce((acc, v) => {
    if (!acc[v.style]) {
      acc[v.style] = { count: 0, totalPlate: 0, totalBase: 0 };
    }
    acc[v.style].count += 1;
    acc[v.style].totalPlate += Number(v.price_per_plate_npr || 0);
    acc[v.style].totalBase += Number(v.base_price_npr || 0);
    return acc;
  }, {});

  const rows = Object.entries(grouped).map(([name, info], idx) => ({
    id: `CAT-${String(idx + 1).padStart(2, "0")}`,
    name,
    count: info.count,
    avgPlate: Math.round(info.totalPlate / info.count),
    avgBase: Math.round(info.totalBase / info.count),
  }));

  return (
    <div className="mt-5 space-y-5">
      <Card className="overflow-hidden p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Venue Categories
            </h2>
            <p className="text-xs text-slate-500">
              Categories derived from active venue listings and pricing tiers.
            </p>
          </div>
          <span className="rounded bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
            Total Categories: {rows.length}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                <th className="px-5 py-3">Category ID</th>
                <th className="px-4 py-3">Category Name</th>
                <th className="px-4 py-3">Venues</th>
                <th className="px-4 py-3">Avg. Base Charge</th>
                <th className="px-4 py-3">Avg. Plate Rate</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-mono text-xs text-slate-500">
                    #{row.id}
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    {row.name}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700">
                    {row.count} Venues
                  </td>
                  <td className="px-4 py-3 text-xs font-medium text-slate-800">
                    {formatNpr(row.avgBase)}
                  </td>
                  <td className="px-4 py-3 text-xs font-medium text-slate-800">
                    {formatNpr(row.avgPlate)}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Button
                      type="button"
                      variant="outline"
                      className="min-h-8 px-2.5 text-xs"
                      onClick={() => onFilterByStyle(row.name)}
                    >
                      View Venues
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

export function LocationsPanel({ venues = [], bookings = [], onFilterByCity }) {
  const [previewCity, setPreviewCity] = useState("");
  const [previewMsg, setPreviewMsg] = useState("");

  const cityMap = venues.reduce((acc, v) => {
    acc[v.city] = (acc[v.city] || 0) + 1;
    return acc;
  }, {});

  const rows = Object.entries(cityMap).map(([city, count], idx) => ({
    id: `LOC-${String(idx + 1).padStart(2, "0")}`,
    city,
    count,
  }));

  const topCity =
    rows.slice().sort((a, b) => b.count - a.count)[0]?.city || "Kathmandu";

  function handlePreviewSave(e) {
    e.preventDefault();
    if (!previewCity.trim()) return;
    setPreviewMsg(
      `Location "${previewCity.trim()}" previewed. Add a venue in this city from the Venues tab to persist it in PostgreSQL.`,
    );
    setPreviewCity("");
  }

  return (
    <div className="mt-5 space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            Total Locations
          </p>
          <p className="mt-1.5 text-2xl font-bold text-slate-900">
            {rows.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Active regional hubs</p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            Total Venues Across Regions
          </p>
          <p className="mt-1.5 text-2xl font-bold text-slate-900">
            {venues.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Listed partner venues</p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            Top Performing Hub
          </p>
          <p className="mt-1.5 text-2xl font-bold text-slate-900">{topCity}</p>
          <p className="mt-1 text-xs text-slate-500">
            {bookings.length} total system bookings
          </p>
        </Card>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-bold text-slate-900">
            Regional Hubs Directory
          </h2>
          <span className="text-xs text-slate-500">
            Showing {rows.length} locations
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[580px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                <th className="px-5 py-3">Location ID</th>
                <th className="px-4 py-3">Location Name</th>
                <th className="px-4 py-3">Number of Venues</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-mono text-xs text-slate-500">
                    #{row.id}
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    {row.city}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700">
                    {row.count} Venues
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span className="rounded bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                      Active
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Button
                      type="button"
                      variant="outline"
                      className="min-h-8 px-2.5 text-xs"
                      onClick={() => onFilterByCity(row.city)}
                    >
                      View Venues
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <h3 className="text-base font-bold text-slate-900">
          Add Regional Hub (UI Preview)
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Locations are automatically populated from cities assigned on venues.
        </p>
        <form
          onSubmit={handlePreviewSave}
          className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <label
              htmlFor="loc-name"
              className="block text-xs font-semibold text-slate-700"
            >
              Location Name
            </label>
            <input
              id="loc-name"
              type="text"
              placeholder="e.g. Biratnagar"
              value={previewCity}
              onChange={(e) => setPreviewCity(e.target.value)}
              className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-brand-600"
            />
          </div>
          <Button type="submit">Preview Location</Button>
        </form>
        {previewMsg && (
          <p className="mt-3 text-xs font-medium text-brand-700">
            {previewMsg}
          </p>
        )}
      </Card>
    </div>
  );
}

export function BookingVenuesPanel({
  bookings = [],
  venues = [],
  onOpenBookingModal,
}) {
  const [selectedVenueId, setSelectedVenueId] = useState(
    venues[0]?.id ? String(venues[0].id) : "",
  );
  const selectedVenue =
    venues.find((v) => String(v.id) === String(selectedVenueId)) || venues[0];

  return (
    <div className="mt-5 space-y-5">
      <Card className="overflow-hidden p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-brand-600 uppercase">
              Relational Mapping
            </p>
            <h2 className="text-base font-bold text-slate-900">
              Booking Venues Assignments
            </h2>
          </div>
          <span className="rounded bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
            Active Assignments: {bookings.length}
          </span>
        </div>

        {bookings.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500">
            No booking-to-venue assignments yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  <th className="px-4 py-3">Assignment ID</th>
                  <th className="px-4 py-3">Booking ID</th>
                  <th className="px-4 py-3">Event / Client</th>
                  <th className="px-4 py-3">Venue ID</th>
                  <th className="px-4 py-3">Venue Name</th>
                  <th className="px-4 py-3">Event Date</th>
                  <th className="px-4 py-3">City</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((b, idx) => (
                  <tr key={b.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">
                      #BV-{String(idx + 1).padStart(3, "0")}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-800">
                      #{b.booking_code}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-semibold text-slate-900">
                        {b.client_name || b.event_type}
                      </p>
                      <p className="text-slate-500">{b.guest_count} Pax</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">
                      #VEN-{String(b.venue_id).padStart(2, "0")}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {b.venue_name}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      {b.event_date_str} ({b.shift})
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      {b.venue_city}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {selectedVenue && (
        <Card>
          <h3 className="text-base font-bold text-slate-900">
            Quick Venue Assignment &amp; Reservation
          </h3>
          <div className="mt-4 grid gap-5 lg:grid-cols-2">
            <div>
              <label
                htmlFor="bv-venue"
                className="block text-xs font-semibold text-slate-700"
              >
                Select Venue
              </label>
              <select
                id="bv-venue"
                value={selectedVenue.id}
                onChange={(e) => setSelectedVenueId(e.target.value)}
                className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-brand-600"
              >
                {venues.map((v) => (
                  <option key={v.id} value={v.id}>
                    #VEN-{String(v.id).padStart(2, "0")} - {v.name} ({v.city})
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <p className="font-bold text-slate-900">{selectedVenue.name}</p>
                <span className="rounded bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                  Available
                </span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-slate-600">
                <span>Category: {selectedVenue.style}</span>
                <span>City: {selectedVenue.city}</span>
                <span>
                  Capacity: {selectedVenue.capacity_min} -{" "}
                  {selectedVenue.capacity_max} Pax
                </span>
                <span>
                  Per Plate: {formatNpr(selectedVenue.price_per_plate_npr)}
                </span>
              </div>
              <div className="mt-3 flex justify-end">
                <Button
                  type="button"
                  onClick={() => onOpenBookingModal(selectedVenue)}
                >
                  Book Selected Venue
                </Button>
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}

export function ReportsPanel({
  bookings = [],
  venues = [],
  onExportCsv,
}) {
  const confirmed = bookings.filter((b) => b.status === "approved");
  const pending = bookings.filter((b) => b.status === "pending");
  const cancelled = bookings.filter(
    (b) => b.status === "cancelled" || b.status === "rejected",
  );
  const grossTotal = confirmed.reduce(
    (sum, b) => sum + Number(b.total_amount_npr || 0),
    0,
  );
  const avgBooking =
    bookings.length > 0
      ? Math.round(
          bookings.reduce((s, b) => s + Number(b.total_amount_npr || 0), 0) /
            bookings.length,
        )
      : 0;

  const styleCounts = venues.reduce((acc, v) => {
    acc[v.style] = (acc[v.style] || 0) + 1;
    return acc;
  }, {});
  const cityCounts = venues.reduce((acc, v) => {
    acc[v.city] = (acc[v.city] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="mt-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Reports &amp; Analytics
          </h2>
          <p className="text-xs text-slate-500">
            Live booking totals, revenue summary, and venue breakdown.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          <Button type="button" variant="outline" onClick={onExportCsv}>
            Export CSV
          </Button>
          <Button type="button" onClick={() => window.print()}>
            Print Report
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="p-4">
          <p className="text-xs font-medium text-slate-500">Total Bookings</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {bookings.length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-slate-500">
            Confirmed Bookings
          </p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">
            {confirmed.length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-slate-500">Pending Bookings</p>
          <p className="mt-1 text-2xl font-bold text-amber-700">
            {pending.length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-slate-500">
            Cancelled / Rejected
          </p>
          <p className="mt-1 text-2xl font-bold text-red-700">
            {cancelled.length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-slate-500">
            Confirmed Revenue
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {formatNpr(grossTotal)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-slate-500">
            Avg. Booking Value
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {formatNpr(avgBooking)}
          </p>
        </Card>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Card>
          <h3 className="text-sm font-bold text-slate-900">
            Popular Venue Categories
          </h3>
          <div className="mt-3 space-y-3 text-xs">
            {Object.entries(styleCounts).map(([style, count]) => {
              const pct = venues.length
                ? Math.round((count / venues.length) * 100)
                : 0;
              return (
                <div key={style}>
                  <div className="flex justify-between font-medium text-slate-700">
                    <span>{style}</span>
                    <span>
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 w-full rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-brand-600"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <h3 className="text-sm font-bold text-slate-900">
            Venues by Location
          </h3>
          <div className="mt-3 space-y-3 text-xs">
            {Object.entries(cityCounts).map(([city, count]) => {
              const pct = venues.length
                ? Math.round((count / venues.length) * 100)
                : 0;
              return (
                <div key={city}>
                  <div className="flex justify-between font-medium text-slate-700">
                    <span>{city}</span>
                    <span>
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 w-full rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-slate-700"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="border-b border-slate-200 px-5 py-3.5">
          <h3 className="text-sm font-bold text-slate-900">
            Booking Report Summary
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                <th className="px-4 py-2.5">Booking ID</th>
                <th className="px-4 py-2.5">Venue</th>
                <th className="px-4 py-2.5">Event Date</th>
                <th className="px-4 py-2.5">Amount (NPR)</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td className="px-4 py-2.5 font-mono text-xs text-slate-700">
                    #{b.booking_code}
                  </td>
                  <td className="px-4 py-2.5 font-medium text-slate-900">
                    {b.venue_name}
                  </td>
                  <td className="px-4 py-2.5 text-xs text-slate-600">
                    {b.event_date_str}
                  </td>
                  <td className="px-4 py-2.5 text-xs font-semibold text-slate-900">
                    {formatNpr(b.total_amount_npr)}
                  </td>
                  <td className="px-4 py-2.5 text-xs font-semibold capitalize text-slate-700">
                    {b.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
