import { useEffect, useState } from "react";
import Card from "../ui/Card";
import { apiRequest } from "../../utils/api";

const WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

function pad2(n) {
  return String(n).padStart(2, "0");
}

export default function CalendarView({ venues = [], onBookVenue }) {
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
  const displayDate = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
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
  for (let i = 0; i < firstDay; i++) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(day);
  }

  function badgeClass(status) {
    if (status === "approved") {
      return "bg-red-100 text-red-800 border-red-200";
    }
    if (status === "pending") {
      return "bg-amber-100 text-amber-800 border-amber-200";
    }
    return "bg-emerald-800 text-white border-emerald-900";
  }

  function statusText(status) {
    if (status === "approved") return "Sold";
    if (status === "pending") return "Hold";
    return "Open";
  }

  return (
    <Card>
      <div className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-4 lg:flex-row lg:items-center">
        <div>
          <p className="text-[11px] font-bold tracking-wider text-brand-700 uppercase">
            Auspicious Wedding Muhurat Calibrated
          </p>
          <h2 className="mt-0.5 font-serif text-xl font-bold text-stone-900">
            Real-Time Calendar &amp; Shift Availability
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {venues.length > 0 && (
            <select
              aria-label="Select venue for calendar"
              value={activeVenue?.id || ""}
              onChange={(e) => setSelectedVenueId(e.target.value)}
              className="min-h-10 rounded-lg border border-stone-300 bg-white px-3 text-sm font-semibold text-stone-800 outline-none focus:border-brand-600"
            >
              {venues.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.city})
                </option>
              ))}
            </select>
          )}

          <div className="flex items-center gap-2 rounded-lg border border-stone-200 bg-stone-50 px-2 py-1">
            <button
              type="button"
              onClick={() => setMonthOffset((m) => m - 1)}
              className="cursor-pointer rounded px-2 py-1 text-xs font-bold text-stone-700 hover:bg-white"
            >
              &lt;
            </button>
            <span className="min-w-32 text-center text-xs font-bold text-stone-900">
              {monthLabel}
            </span>
            <button
              type="button"
              onClick={() => setMonthOffset((m) => m + 1)}
              className="cursor-pointer rounded px-2 py-1 text-xs font-bold text-stone-700 hover:bg-white"
            >
              &gt;
            </button>
          </div>
        </div>
      </div>

      {/* Availability Key (Matching PDF Figure 2) */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <span className="font-semibold text-stone-600">Availability Key:</span>
          <span className="inline-flex items-center gap-1.5 text-stone-700">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-800" />
            Open Available
          </span>
          <span className="inline-flex items-center gap-1.5 text-stone-700">
            <span className="h-2.5 w-2.5 rounded-full bg-red-600" />
            Locked / Reserved
          </span>
          <span className="inline-flex items-center gap-1.5 text-stone-700">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
            Under 24h Escrow Hold
          </span>
        </div>
        {loading && (
          <span className="text-xs font-medium text-stone-500">
            Syncing slots...
          </span>
        )}
      </div>

      <div className="mt-4 overflow-x-auto">
        <div className="min-w-[640px]">
          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold tracking-wider text-stone-500">
            {WEEKDAYS.map((w) => (
              <div key={w} className="py-1.5">
                {w}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {cells.map((day, idx) => {
              if (!day) {
                return (
                  <div
                    key={`empty-${idx}`}
                    className="h-20 rounded-xl bg-stone-50/50"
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
                  className={`flex h-20 flex-col justify-between rounded-xl border p-2 ${
                    isPast
                      ? "border-stone-100 bg-stone-50 opacity-50"
                      : "border-stone-200 bg-white hover:border-brand-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-stone-800">
                      {day}
                    </span>
                    {!isPast && activeVenue && onBookVenue && (
                      <button
                        type="button"
                        onClick={() => onBookVenue(activeVenue)}
                        className="cursor-pointer text-[10px] font-semibold text-brand-700 hover:underline"
                      >
                        Book
                      </button>
                    )}
                  </div>

                  <div className="space-y-1 text-[10px] font-semibold">
                    <div
                      className={`rounded border px-1.5 py-0.5 ${badgeClass(dayStatus)}`}
                    >
                      D: {statusText(dayStatus)}
                    </div>
                    <div
                      className={`rounded border px-1.5 py-0.5 ${badgeClass(eveStatus)}`}
                    >
                      E: {statusText(eveStatus)}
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
