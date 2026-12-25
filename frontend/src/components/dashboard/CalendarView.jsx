import { useEffect, useState } from "react";
import Card from "../ui/Card";
import { apiRequest } from "../../utils/api";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function pad2(n) {
  return String(n).padStart(2, "0");
}

export default function CalendarView({ venues = [], canBook = true, onBookVenue }) {
  const [selectedVenueId, setSelectedVenueId] = useState(
    venues[0]?.id ? String(venues[0].id) : "",
  );
  const [monthOffset, setMonthOffset] = useState(1);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [loading, setLoading] = useState(false);

  const activeVenue =
    venues.find((v) => String(v.id) === String(selectedVenueId)) || venues[0];

  useEffect(() => {
    if (!activeVenue?.id) return;
    let active = true;
    Promise.resolve()
      .then(() => {
        if (active) setLoading(true);
        return apiRequest(`/api/venues/${activeVenue.id}`);
      })
      .then((data) => {
        if (active) setBookedSlots(data.bookedSlots || []);
      })
      .catch(() => {
        if (active) setBookedSlots([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeVenue?.id]);

  const now = new Date();
  const displayDate = new Date(
    now.getFullYear(),
    now.getMonth() + monthOffset,
    1,
  );
  const year = displayDate.getFullYear();
  const month = displayDate.getMonth();
  const monthLabel = displayDate.toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayStr = new Date().toISOString().split("T")[0];

  const slotMap = {};
  for (const s of bookedSlots) {
    slotMap[`${s.event_date}_${s.shift}`] = s.status;
  }

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) cells.push(day);
  while (cells.length % 7 !== 0) cells.push(null);

  function statusClass(status) {
    if (status === "approved") return "font-semibold text-red-700";
    if (status === "pending") return "font-semibold text-amber-700";
    return "text-slate-600";
  }

  function statusText(status) {
    if (status === "approved") return "Booked";
    if (status === "pending") return "Hold";
    return "Open";
  }

  return (
    <Card>
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Venue Slot Availability
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Day (8:00 AM–3:00 PM) and Evening (4:00 PM–11:00 PM) shift availability.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {venues.length > 0 && (
            <select
              aria-label="Select venue for calendar"
              value={activeVenue?.id || ""}
              onChange={(e) => setSelectedVenueId(e.target.value)}
              className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-800 outline-none focus:border-brand-600"
            >
              {venues.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.city})
                </option>
              ))}
            </select>
          )}

          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1">
            <button
              type="button"
              onClick={() => setMonthOffset((m) => m - 1)}
              className="cursor-pointer rounded px-2 py-1 text-xs font-medium text-slate-700 hover:bg-white"
            >
              Prev
            </button>
            <span className="min-w-28 text-center tabular-nums text-xs font-semibold text-slate-900">
              {monthLabel}
            </span>
            <button
              type="button"
              onClick={() => setMonthOffset((m) => m + 1)}
              className="cursor-pointer rounded px-2 py-1 text-xs font-medium text-slate-700 hover:bg-white"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
        <div className="flex flex-wrap items-center gap-4">
          <span>
            <strong className="font-medium text-slate-700">Open:</strong> Available
          </span>
          <span>
            <strong className="font-medium text-red-700">Booked:</strong> Confirmed
          </span>
          <span>
            <strong className="font-medium text-amber-700">Hold:</strong> Pending approval
          </span>
        </div>
        {loading && <span className="text-slate-500">Loading slots...</span>}
      </div>

      <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200">
        <div className="min-w-[640px] bg-slate-200">
          <div className="grid grid-cols-7 gap-px border-b border-slate-200 text-center text-xs font-semibold text-slate-600">
            {WEEKDAYS.map((w) => (
              <div key={w} className="bg-slate-50 py-2">
                {w}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-px">
            {cells.map((day, idx) => {
              if (!day) {
                return (
                  <div
                    key={`empty-${idx}`}
                    className="min-h-20 bg-slate-50"
                  />
                );
              }

              const dateStr = `${year}-${pad2(month + 1)}-${pad2(day)}`;
              const isPast = dateStr < todayStr;
              const dayStatus = slotMap[`${dateStr}_day`];
              const eveStatus = slotMap[`${dateStr}_evening`];

              return (
                <div
                  key={dateStr}
                  className={`flex min-h-20 flex-col justify-between p-2.5 ${
                    isPast ? "bg-slate-50 text-slate-400" : "bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="tabular-nums text-xs font-semibold text-slate-900">
                      {day}
                    </span>
                    {!isPast && canBook && activeVenue && onBookVenue && (
                      <button
                        type="button"
                        onClick={() => onBookVenue(activeVenue)}
                        className="cursor-pointer text-xs font-medium text-brand-600 hover:underline"
                      >
                        Book
                      </button>
                    )}
                  </div>

                  <div className="mt-2 space-y-0.5 tabular-nums text-xs">
                    <div className={statusClass(dayStatus)}>
                      Day: {statusText(dayStatus)}
                    </div>
                    <div className={statusClass(eveStatus)}>
                      Eve: {statusText(eveStatus)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Card>
  );
}
