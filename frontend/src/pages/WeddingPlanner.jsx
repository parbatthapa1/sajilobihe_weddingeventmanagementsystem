import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { apiRequest, formatNpr } from "../utils/api";
import { useAuth } from "../context/useAuth";

const FUNCTIONS_LIST = [
  "Engagement",
  "Mehendi & Haldi",
  "Sangeet Night",
  "Vivaha (Lagan)",
  "Grand Reception",
];

const VENUE_TIERS = [
  { id: "courtyard", label: "Heritage Courtyard / Temple", base: 145000, plate: 1250 },
  { id: "banquet", label: "Palace Banquet Hall", base: 185000, plate: 1450 },
  { id: "resort", label: "Luxury Ballroom / Lakeside Resort", base: 240000, plate: 1650 },
];

const ADDON_SERVICES = [
  { id: "Mandap & Stage Decor", price: 65000 },
  { id: "Photography & Cinema Crew", price: 75000 },
  { id: "Bridal Makeup & Hair Styling", price: 32000 },
  { id: "Panche Baja & Sangeet DJ", price: 35000 },
  { id: "Pandit, Puja Kit & Doli Car", price: 37000 },
  { id: "Bridal & Groom Attire Rental", price: 28000 },
  { id: "Invitation Cards & E-Invites", price: 18000 },
];

const TOMORROW_DATE = new Date(Date.now() + 86400000)
  .toISOString()
  .split("T")[0];

export default function WeddingPlanner() {
  const { user } = useAuth();
  const location = useLocation();
  const preset = location.state?.packagePreset || null;

  const [coupleTitle, setCoupleTitle] = useState(
    preset ? preset.title : "Family Wedding Celebration",
  );
  const [city, setCity] = useState("Kathmandu");
  const [eventDate, setEventDate] = useState("2026-11-25");
  const [guestCount, setGuestCount] = useState(350);
  const [venueTierId, setVenueTierId] = useState("banquet");
  const [selectedFunctions, setSelectedFunctions] = useState([
    "Mehendi & Haldi",
    "Vivaha (Lagan)",
    "Grand Reception",
  ]);
  const [selectedAddons, setSelectedAddons] = useState([
    "Mandap & Stage Decor",
    "Photography & Cinema Crew",
    "Bridal Makeup & Hair Styling",
  ]);
  const [notes, setNotes] = useState("");
  const [saaitMatch, setSaaitMatch] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/api/extras/saait")
      .then((data) => {
        if (!active) return;
        const found = (data.dates || []).find((d) => d.adDate === eventDate);
        setSaaitMatch(found || null);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [eventDate]);

  function toggleItem(list, setList, value) {
    setList((prev) =>
      prev.includes(value) ? prev.filter((i) => i !== value) : [...prev, value],
    );
  }

  const tier = VENUE_TIERS.find((t) => t.id === venueTierId) || VENUE_TIERS[1];
  const fnMultiplier = Math.max(1, Math.round(selectedFunctions.length * 0.65));
  const venueTotal = tier.base * fnMultiplier;
  const cateringTotal = Number(guestCount || 0) * tier.plate;
  const addonsTotal = ADDON_SERVICES.filter((a) =>
    selectedAddons.includes(a.id),
  ).reduce((sum, a) => sum + a.price, 0);

  const subtotal = venueTotal + cateringTotal + addonsTotal;
  const vat = Math.round(subtotal * 0.13);
  const grandTotal = subtotal + vat;
  const deposit20 = Math.round(grandTotal * 0.2);

  async function handleSavePlan(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      const data = await apiRequest("/api/extras/plans", {
        method: "POST",
        body: JSON.stringify({
          coupleTitle,
          city,
          eventDate,
          guestCount: Number(guestCount),
          functions: selectedFunctions,
          selectedServices: selectedAddons,
          estimatedTotalNpr: grandTotal,
          advanceDepositNpr: deposit20,
          notes,
        }),
      });
      setSuccess(data.message || "Wedding plan saved to your dashboard.");
    } catch (err) {
      setError(err.message || "Could not save plan");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="py-12 sm:py-16">
      <Container>
        <div className="max-w-2xl">
          <h1 className="font-['Newsreader',Georgia,serif] text-[28px] leading-9 font-semibold tracking-[-0.02em] text-[#18181B] sm:text-[40px] sm:leading-[48px]">
            Multi-Function Wedding Budget Planner
          </h1>
          <p className="mt-3 text-[16px] leading-6 text-[#52525B]">
            Choose your wedding ceremonies, guest count, hall tier, and artists
            to preview an itemized NPR estimate with 13% VAT and 20% advance
            deposit.
          </p>
        </div>

        <form
          onSubmit={handleSavePlan}
          className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start"
        >
          <div className="space-y-6 rounded-[10px] border border-[#DDD4C5] bg-white p-6 lg:col-span-7">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="plan-title"
                  className="block text-[14px] font-medium text-[#18181B]"
                >
                  Plan Title
                </label>
                <input
                  id="plan-title"
                  type="text"
                  required
                  value={coupleTitle}
                  onChange={(e) => setCoupleTitle(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-[6px] border border-[#DDD4C5] bg-[#F4EFE6] px-3 text-[15px]"
                />
              </div>
              <div>
                <label
                  htmlFor="plan-city"
                  className="block text-[14px] font-medium text-[#18181B]"
                >
                  City
                </label>
                <select
                  id="plan-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-[6px] border border-[#DDD4C5] bg-[#F4EFE6] px-3 text-[15px]"
                >
                  <option value="Kathmandu">Kathmandu</option>
                  <option value="Lalitpur">Lalitpur</option>
                  <option value="Pokhara">Pokhara</option>
                  <option value="Bhaktapur">Bhaktapur</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="plan-date"
                  className="block text-[14px] font-medium text-[#18181B]"
                >
                  Primary Wedding Date (AD)
                </label>
                <input
                  id="plan-date"
                  type="date"
                  required
                  min={TOMORROW_DATE}
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-[6px] border border-[#DDD4C5] bg-[#F4EFE6] px-3 text-[15px]"
                />
                {saaitMatch && (
                  <p className="mt-1.5 text-[13px] font-medium text-[#15803D]">
                    Matches Saait: {saaitMatch.bsDate} ({saaitMatch.category})
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="plan-guests"
                  className="block text-[14px] font-medium text-[#18181B]"
                >
                  Expected Guests: <span className="tabular-nums">{guestCount}</span>
                </label>
                <input
                  id="plan-guests"
                  type="number"
                  min={50}
                  max={2000}
                  step={25}
                  value={guestCount}
                  onChange={(e) => setGuestCount(Number(e.target.value))}
                  className="mt-1.5 h-11 w-full rounded-[6px] border border-[#DDD4C5] bg-[#F4EFE6] px-3 tabular-nums text-[15px]"
                />
              </div>
            </div>

            <div className="border-t border-[#DDD4C5] pt-5">
              <p className="text-[14px] font-medium text-[#18181B]">
                1. Ceremonies &amp; Functions Included
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {FUNCTIONS_LIST.map((fn) => {
                  const active = selectedFunctions.includes(fn);
                  return (
                    <button
                      key={fn}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        toggleItem(selectedFunctions, setSelectedFunctions, fn)
                      }
                      className={`cursor-pointer rounded-[6px] border px-3 py-2 text-[14px] transition-colors ${
                        active
                          ? "border-[#B8110A] bg-[#B8110A] font-medium text-white"
                          : "border-[#DDD4C5] bg-[#F4EFE6] text-[#18181B] hover:border-[#18181B]"
                      }`}
                    >
                      {fn}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-[#DDD4C5] pt-5">
              <label
                htmlFor="plan-tier"
                className="block text-[14px] font-medium text-[#18181B]"
              >
                2. Venue Tier
              </label>
              <select
                id="plan-tier"
                value={venueTierId}
                onChange={(e) => setVenueTierId(e.target.value)}
                className="mt-2 h-11 w-full rounded-[6px] border border-[#DDD4C5] bg-[#F4EFE6] px-3 text-[15px]"
              >
                {VENUE_TIERS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label} (Base {formatNpr(t.base)} · {formatNpr(t.plate)}/plate)
                  </option>
                ))}
              </select>
            </div>

            <div className="border-t border-[#DDD4C5] pt-5">
              <p className="text-[14px] font-medium text-[#18181B]">
                3. Wedding Services &amp; Artists
              </p>
              <div className="mt-3 space-y-2">
                {ADDON_SERVICES.map((item) => {
                  const checked = selectedAddons.includes(item.id);
                  return (
                    <label
                      key={item.id}
                      className="flex cursor-pointer items-center justify-between rounded-[6px] border border-[#DDD4C5] bg-[#F4EFE6] px-4 py-3 text-[14px]"
                    >
                      <span className="flex items-center gap-3 text-[#18181B]">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            toggleItem(selectedAddons, setSelectedAddons, item.id)
                          }
                          className="h-4 w-4 accent-[#B8110A]"
                        />
                        {item.id}
                      </span>
                      <span className="tabular-nums font-medium text-[#18181B]">
                        {formatNpr(item.price)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="plan-notes"
                className="block text-[14px] font-medium text-[#18181B]"
              >
                Family Notes (Optional)
              </label>
              <textarea
                id="plan-notes"
                rows={2}
                placeholder="Vegetarian only for Vivaha day, outstation hotel block needed..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1.5 w-full rounded-[6px] border border-[#DDD4C5] bg-[#F4EFE6] p-3 text-[14px]"
              />
            </div>
          </div>

          <aside className="rounded-[10px] border border-[#DDD4C5] bg-white p-6 lg:col-span-5">
            <h2 className="font-['Newsreader',Georgia,serif] text-[24px] leading-8 font-semibold text-[#18181B]">
              Estimated Wedding Budget
            </h2>
            <p className="mt-1 text-[14px] text-[#52525B]">
              {city} · {selectedFunctions.length} functions · {guestCount} guests
            </p>

            <dl className="mt-6 divide-y divide-[#DDD4C5] border-t border-[#DDD4C5] text-[14px]">
              <div className="flex justify-between py-3">
                <dt className="text-[#52525B]">
                  Venue Allocation ({fnMultiplier} slot unit{fnMultiplier > 1 ? "s" : ""})
                </dt>
                <dd className="tabular-nums font-medium text-[#18181B]">
                  {formatNpr(venueTotal)}
                </dd>
              </div>
              <div className="flex justify-between py-3">
                <dt className="text-[#52525B]">
                  Catering ({guestCount} x {formatNpr(tier.plate)})
                </dt>
                <dd className="tabular-nums font-medium text-[#18181B]">
                  {formatNpr(cateringTotal)}
                </dd>
              </div>
              <div className="flex justify-between py-3">
                <dt className="text-[#52525B]">
                  Selected Services ({selectedAddons.length})
                </dt>
                <dd className="tabular-nums font-medium text-[#18181B]">
                  {formatNpr(addonsTotal)}
                </dd>
              </div>
              <div className="flex justify-between py-3">
                <dt className="text-[#52525B]">13% Government VAT</dt>
                <dd className="tabular-nums font-medium text-[#18181B]">
                  {formatNpr(vat)}
                </dd>
              </div>
              <div className="flex justify-between py-4">
                <dt className="text-[16px] font-medium text-[#18181B]">
                  Estimated Grand Total
                </dt>
                <dd className="tabular-nums text-[20px] font-semibold text-[#18181B]">
                  {formatNpr(grandTotal)}
                </dd>
              </div>
              <div className="flex justify-between pt-4">
                <dt className="font-medium text-[#18181B]">
                  20% Advance Deposit
                </dt>
                <dd className="tabular-nums text-[16px] font-semibold text-[#18181B]">
                  {formatNpr(deposit20)}
                </dd>
              </div>
            </dl>

            <div className="mt-6 space-y-3">
              {error && <Alert type="error">{error}</Alert>}
              {success && (
                <Alert type="success">
                  {success}{" "}
                  <Link to="/dashboard" className="font-semibold underline">
                    View in Dashboard
                  </Link>
                </Alert>
              )}

              {user ? (
                <Button type="submit" disabled={saving} className="w-full">
                  {saving ? "Saving Plan..." : "Save Plan to Dashboard"}
                </Button>
              ) : (
                <Button as={Link} to="/login" className="w-full">
                  Log in to Save This Wedding Plan
                </Button>
              )}

              <Button as={Link} to="/venues" variant="outline" className="w-full">
                Check Matching Halls
              </Button>
            </div>
          </aside>
        </form>
      </Container>
    </section>
  );
}
