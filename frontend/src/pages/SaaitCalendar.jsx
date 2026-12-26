import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { apiRequest } from "../utils/api";

const SAAIT_TYPES = [
  "All",
  "Wedding Saait",
  "Bratabandha Saait",
  "Pasni Saait",
  "Agni (Havan) Saait",
];

const BS_MONTHS = [
  "All",
  "Baishakh",
  "Jestha",
  "Ashadh",
  "Mangsir",
  "Magh",
  "Falgun",
];

export default function SaaitCalendar() {
  const [dates, setDates] = useState([]);
  const [category, setCategory] = useState("All");
  const [month, setMonth] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (category !== "All") params.set("category", category);
    if (month !== "All") params.set("month", month);

    apiRequest(`/api/extras/saait?${params.toString()}`)
      .then((data) => {
        if (active) {
          setDates(data.dates || []);
          setError("");
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load Saait 2083 calendar");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category, month]);

  return (
    <section className="py-12 sm:py-16">
      <Container>
        <div className="rounded-[10px] border border-[#DDD4C5] bg-white p-6 sm:p-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="font-['Newsreader',Georgia,serif] text-[28px] leading-9 font-semibold tracking-[-0.02em] text-[#18181B] sm:text-[40px] sm:leading-[48px]">
                Saait 2083 BS Auspicious Ceremony Dates
              </h1>
              <p className="mt-3 text-[16px] leading-6 text-[#52525B]">
                Compare Bikram Sambat (2083 BS) and Gregorian (AD) wedding,
                bratabandha, pasni, and havan lagan dates alongside live hall
                availability across Nepal.
              </p>
            </div>
            <Button as={Link} to="/plan">
              Plan Event Budget
            </Button>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#DDD4C5] pt-6">
            <div className="flex flex-wrap gap-2">
              {SAAIT_TYPES.map((t) => {
                const active = category === t;
                return (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(t)}
                    className={`cursor-pointer rounded-[6px] border px-3 py-2 text-[14px] leading-5 transition-colors duration-[180ms] ease-out ${
                      active
                        ? "border-[#B8110A] bg-[#B8110A] font-medium text-white"
                        : "border-[#DDD4C5] bg-[#F4EFE6] text-[#18181B] hover:border-[#18181B]"
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>

            <select
              aria-label="Filter by Bikram Sambat month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="h-11 rounded-[6px] border border-[#DDD4C5] bg-[#F4EFE6] px-3 text-[14px] font-medium text-[#18181B] outline-none"
            >
              {BS_MONTHS.map((m) => (
                <option key={m} value={m}>
                  {m === "All" ? "All 2083 BS Months" : `${m} 2083`}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="mt-6">
            <Alert type="error">{error}</Alert>
          </div>
        )}

        <div className="mt-8 overflow-hidden rounded-[10px] border border-[#DDD4C5] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-left text-[15px]">
              <thead>
                <tr className="border-b border-[#DDD4C5] bg-[#F4EFE6] text-[14px] font-medium text-[#52525B]">
                  <th className="px-6 py-4">BS Date (2083)</th>
                  <th className="px-4 py-4">AD Date &amp; Day</th>
                  <th className="px-4 py-4">Ceremony Type</th>
                  <th className="px-4 py-4">Muhurat Detail</th>
                  <th className="px-4 py-4">Halls Open</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DDD4C5]">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-[#52525B]">
                      Loading 2083 BS dates...
                    </td>
                  </tr>
                ) : dates.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-[#52525B]">
                      No auspicious dates match the selected filter.
                    </td>
                  </tr>
                ) : (
                  dates.map((row) => (
                    <tr key={row.id} className="hover:bg-[#F4EFE6]/60">
                      <td className="px-6 py-4 tabular-nums font-semibold text-[#18181B]">
                        {row.bsDate}
                      </td>
                      <td className="px-4 py-4 tabular-nums text-[#52525B]">
                        {row.adDate} · {row.weekday}
                      </td>
                      <td className="px-4 py-4 text-[#18181B]">{row.category}</td>
                      <td className="px-4 py-4 text-[14px] text-[#52525B]">
                        {row.auspiciousNote}
                      </td>
                      <td className="px-4 py-4 tabular-nums font-medium text-[#18181B]">
                        {row.availableHalls} / {row.totalHalls} halls open
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Button
                          as={Link}
                          to="/venues"
                          variant="outline"
                          className="min-h-10 px-3 text-[14px]"
                        >
                          Browse Halls
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </Container>
    </section>
  );
}
