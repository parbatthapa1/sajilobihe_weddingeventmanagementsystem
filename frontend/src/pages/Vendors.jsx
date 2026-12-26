import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { apiRequest, formatNpr } from "../utils/api";
import { useAuth } from "../context/useAuth";

const CATEGORY_TABS = [
  { id: "all", label: "All Artists & Studios" },
  { id: "photographer", label: "Wedding Photographers" },
  { id: "makeup", label: "Bridal Makeup Artists" },
];

const TOMORROW_DATE = new Date(Date.now() + 86400000)
  .toISOString()
  .split("T")[0];

const EMPTY_VENDOR_FORM = {
  category: "makeup",
  name: "",
  city: "Kathmandu",
  specialty: "",
  experienceYears: 5,
  packagePriceNpr: 32000,
  deliverables: "",
  bio: "",
  contactPhone: "",
  imageUrl:
    "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1000&q=80",
};

export default function Vendors() {
  const { user } = useAuth();
  const isOwnerOrAdmin = user?.role === "owner" || user?.role === "admin";
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("all");
  const [city, setCity] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("default");

  const [selectedVendor, setSelectedVendor] = useState(null);
  const [eventDate, setEventDate] = useState("");
  const [shift, setShift] = useState("day");
  const [venueName, setVenueName] = useState("");
  const [notes, setNotes] = useState("");
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [editModal, setEditModal] = useState({ open: false, id: null });
  const [editForm, setEditForm] = useState(EMPTY_VENDOR_FORM);
  const [editError, setEditError] = useState("");
  const [editSuccess, setEditSuccess] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (category !== "all") params.set("category", category);
    if (city !== "All") params.set("city", city);
    if (search.trim()) params.set("search", search.trim());
    if (sort !== "default") params.set("sort", sort);

    apiRequest(`/api/vendors?${params.toString()}`)
      .then((data) => {
        if (active) {
          setVendors(data.vendors || []);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Could not load photographers and makeup artists");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category, city, search, sort]);

  function openBookingModal(vendor) {
    setSelectedVendor(vendor);
    setEventDate("");
    setShift("day");
    setVenueName("");
    setNotes("");
    setBookingError("");
    setBookingSuccess("");
  }

  function openCreateModal() {
    setEditModal({ open: true, id: null });
    setEditForm(EMPTY_VENDOR_FORM);
    setEditError("");
    setEditSuccess("");
  }

  function openEditModal(vendor) {
    setEditModal({ open: true, id: vendor.id });
    setEditForm({
      category: vendor.category,
      name: vendor.name,
      city: vendor.city,
      specialty: vendor.specialty,
      experienceYears: vendor.experience_years,
      packagePriceNpr: vendor.package_price_npr,
      deliverables: vendor.deliverables,
      bio: vendor.bio || "",
      contactPhone: vendor.contact_phone || "",
      imageUrl: vendor.image_url || "",
    });
    setEditError("");
    setEditSuccess("");
  }

  async function reloadVendors() {
    const params = new URLSearchParams();
    if (category !== "all") params.set("category", category);
    if (city !== "All") params.set("city", city);
    if (search.trim()) params.set("search", search.trim());
    if (sort !== "default") params.set("sort", sort);
    const data = await apiRequest(`/api/vendors?${params.toString()}`);
    setVendors(data.vendors || []);
  }

  async function handleEditSubmit(e) {
    e.preventDefault();
    setEditError("");
    setEditSuccess("");
    setSavingEdit(true);
    try {
      if (editModal.id) {
        await apiRequest(`/api/vendors/${editModal.id}`, {
          method: "PUT",
          body: JSON.stringify(editForm),
        });
        setEditSuccess("Service features updated.");
      } else {
        await apiRequest("/api/vendors", {
          method: "POST",
          body: JSON.stringify(editForm),
        });
        setEditSuccess("New photographer / makeup artist added.");
      }
      await reloadVendors();
      setEditModal({ open: false, id: null });
    } catch (err) {
      setEditError(err.message || "Could not save changes");
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleBookSubmit(e) {
    e.preventDefault();
    if (!selectedVendor) return;
    setBookingError("");
    setBookingSuccess("");
    setSubmitting(true);

    try {
      const data = await apiRequest(`/api/vendors/${selectedVendor.id}/book`, {
        method: "POST",
        body: JSON.stringify({
          eventDate,
          shift,
          venueName,
          notes,
        }),
      });
      setBookingSuccess(
        data.message || `Booking request sent for ${selectedVendor.name}.`,
      );
    } catch (err) {
      setBookingError(err.message || "Could not submit booking");
    } finally {
      setSubmitting(false);
    }
  }

  const photographerCount = vendors.filter(
    (v) => v.category === "photographer",
  ).length;
  const makeupCount = vendors.filter((v) => v.category === "makeup").length;

  return (
    <section className="py-12 sm:py-16">
      <Container>
        <div className="rounded-[10px] border border-[#DDD4C5] bg-white p-6 sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="font-['Newsreader',Georgia,serif] text-[28px] leading-9 font-semibold tracking-[-0.02em] text-[#18181B] sm:text-[40px] sm:leading-[48px]">
                Wedding Photographers &amp; Bridal Makeup Artists
              </h1>
              <p className="mt-3 text-[16px] leading-6 text-[#52525B]">
                Compare documentary photography crews and bridal makeup artists
                across Kathmandu, Lalitpur, Pokhara, and Bhaktapur with clear
                NPR package pricing and direct shift reservations.
              </p>
            </div>
            <div className="flex flex-col items-start gap-3 lg:items-end">
              <div className="tabular-nums text-[14px] leading-5 text-[#52525B]">
                <span className="font-medium text-[#18181B]">
                  {photographerCount}
                </span>{" "}
                photographers ·{" "}
                <span className="font-medium text-[#18181B]">{makeupCount}</span>{" "}
                makeup artists shown
              </div>
              {isOwnerOrAdmin && (
                <Button
                  type="button"
                  onClick={openCreateModal}
                  className="min-h-11 px-4 text-[14px]"
                >
                  + Add Photographer / Makeup Artist
                </Button>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-[#DDD4C5] pt-6">
            {CATEGORY_TABS.map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(tab.id)}
                  className={`cursor-pointer rounded-[6px] border px-4 py-2 text-[14px] leading-5 transition-colors duration-[180ms] ease-out ${
                    active
                      ? "border-[#B8110A] bg-[#B8110A] font-medium text-white"
                      : "border-[#DDD4C5] bg-[#F4EFE6] font-normal text-[#18181B] hover:border-[#18181B]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              placeholder="Search name, specialty, deliverables..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-12 rounded-[6px] border border-[#DDD4C5] bg-[#F4EFE6] px-3 text-[16px] leading-6 text-[#18181B] placeholder:text-[#52525B] outline-none hover:border-[#18181B]"
            />

            <select
              aria-label="Filter by city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="h-12 rounded-[6px] border border-[#DDD4C5] bg-[#F4EFE6] px-3 text-[16px] leading-6 text-[#18181B] outline-none hover:border-[#18181B]"
            >
              <option value="All">All Cities</option>
              <option value="Kathmandu">Kathmandu</option>
              <option value="Lalitpur">Lalitpur</option>
              <option value="Pokhara">Pokhara</option>
              <option value="Bhaktapur">Bhaktapur</option>
            </select>

            <select
              aria-label="Sort photographers and makeup artists"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="h-12 rounded-[6px] border border-[#DDD4C5] bg-[#F4EFE6] px-3 text-[16px] leading-6 text-[#18181B] outline-none hover:border-[#18181B]"
            >
              <option value="default">Default Order</option>
              <option value="price_asc">Package Fee: Low to High</option>
              <option value="price_desc">Package Fee: High to Low</option>
              <option value="exp_desc">Most Experienced</option>
            </select>
          </div>
        </div>

        {editSuccess && (
          <div className="mt-6">
            <Alert type="success">{editSuccess}</Alert>
          </div>
        )}
        {error && (
          <div className="mt-6">
            <Alert type="error">{error}</Alert>
          </div>
        )}

        {loading ? (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-96 rounded-[10px] border border-[#DDD4C5] bg-white p-6"
              />
            ))}
          </div>
        ) : vendors.length === 0 ? (
          <div className="mt-8 rounded-[10px] border border-[#DDD4C5] bg-white p-8 text-center">
            <h2 className="font-['Newsreader',Georgia,serif] text-[20px] leading-7 font-semibold text-[#18181B]">
              No photographers or makeup artists matched your filters
            </h2>
            <p className="mt-2 text-[16px] leading-6 text-[#52525B]">
              Reset your search or city filter to see all listed services.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {vendors.map((vendor) => (
              <article
                key={vendor.id}
                className="flex flex-col overflow-hidden rounded-[10px] border border-[#DDD4C5] bg-white transition-[border-color,box-shadow] duration-[180ms] ease-out hover:border-[#C7BCA9] hover:shadow-[0_2px_8px_rgba(24,24,27,0.06)]"
              >
                <div className="aspect-[16/10] overflow-hidden border-b border-[#DDD4C5] bg-[#EAE2D4]">
                  <img
                    src={vendor.image_url}
                    alt={`${vendor.name} — ${vendor.specialty}`}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <p className="text-[14px] leading-5 text-[#52525B]">
                    {vendor.category === "photographer"
                      ? "Wedding Photographer"
                      : "Bridal Makeup Artist"}{" "}
                    · {vendor.city}
                  </p>

                  <h2 className="mt-1 font-['Newsreader',Georgia,serif] text-[20px] leading-7 font-semibold text-[#18181B]">
                    {vendor.name}
                  </h2>

                  <p className="mt-1 text-[14px] leading-5 font-medium text-[#18181B]">
                    {vendor.specialty}
                  </p>

                  <p className="mt-2 text-[14px] leading-5 text-[#52525B]">
                    {vendor.bio}
                  </p>

                  <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[#DDD4C5] pt-4 text-[14px] leading-5">
                    <div>
                      <dt className="text-[#52525B]">Experience</dt>
                      <dd className="mt-1 tabular-nums font-medium text-[#18181B]">
                        {vendor.experience_years} years
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#52525B]">Contact</dt>
                      <dd className="mt-1 truncate tabular-nums font-medium text-[#18181B]">
                        {vendor.contact_phone}
                      </dd>
                    </div>
                  </dl>

                  <p className="mt-3 text-[14px] leading-5 text-[#52525B]">
                    Includes:{" "}
                    <span className="text-[#18181B]">
                      {vendor.deliverables}
                    </span>
                  </p>

                  <div className="mt-auto pt-4">
                    <div className="flex flex-wrap items-end justify-between gap-3 border-t border-[#DDD4C5] pt-4">
                      <div>
                        <p className="text-[14px] leading-5 text-[#52525B]">
                          Package rate
                        </p>
                        <p className="tabular-nums text-[20px] leading-7 font-semibold text-[#18181B]">
                          {formatNpr(vendor.package_price_npr)}
                        </p>
                      </div>

                      {isOwnerOrAdmin ? (
                        <Button
                          type="button"
                          variant="outline"
                          className="min-h-12 px-4 text-[14px]"
                          onClick={() => openEditModal(vendor)}
                        >
                          Edit Features
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          className="min-h-12 px-4 text-[14px]"
                          onClick={() => openBookingModal(vendor)}
                        >
                          {vendor.category === "photographer"
                            ? "Book Photographer"
                            : "Book Makeup Artist"}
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

      {selectedVendor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg overflow-hidden rounded-[10px] border border-[#DDD4C5] bg-white shadow-[0_12px_32px_rgba(24,24,27,0.12)]">
            <div className="flex items-start justify-between gap-4 border-b border-[#DDD4C5] bg-[#F4EFE6] px-6 py-4">
              <div>
                <p className="text-[14px] leading-5 text-[#52525B]">
                  {selectedVendor.category === "photographer"
                    ? "Wedding Photographer"
                    : "Bridal Makeup Artist"}{" "}
                  · {selectedVendor.city}
                </p>
                <h2 className="mt-1 font-['Newsreader',Georgia,serif] text-[24px] leading-8 font-semibold text-[#18181B]">
                  {selectedVendor.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedVendor(null)}
                className="min-h-10 cursor-pointer rounded-[6px] border border-[#DDD4C5] bg-white px-3 text-[14px] font-medium text-[#18181B] hover:border-[#18181B]"
              >
                Close
              </button>
            </div>

            {!user ? (
              <div className="space-y-4 p-6">
                <p className="text-[16px] leading-6 text-[#52525B]">
                  Sign in with your Sajilobihe account to reserve{" "}
                  <strong className="font-medium text-[#18181B]">
                    {selectedVendor.name}
                  </strong>{" "}
                  for your wedding date and shift.
                </p>
                <div className="flex gap-3">
                  <Button as={Link} to="/login" className="flex-1">
                    Log in to Book
                  </Button>
                  <Button
                    as={Link}
                    to="/register"
                    variant="outline"
                    className="flex-1"
                  >
                    Register
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBookSubmit} className="space-y-4 p-6">
                {bookingError && <Alert type="error">{bookingError}</Alert>}
                {bookingSuccess && (
                  <Alert type="success">
                    {bookingSuccess}{" "}
                    <Link to="/dashboard" className="font-semibold underline">
                      View in Dashboard
                    </Link>
                  </Alert>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="vendor-date"
                      className="block text-[14px] leading-5 font-medium text-[#18181B]"
                    >
                      Event Date
                    </label>
                    <input
                      id="vendor-date"
                      type="date"
                      required
                      min={TOMORROW_DATE}
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-[6px] border border-[#DDD4C5] bg-white px-3 text-[14px] text-[#18181B] outline-none focus:border-[#B8110A]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="vendor-shift"
                      className="block text-[14px] leading-5 font-medium text-[#18181B]"
                    >
                      Shift
                    </label>
                    <select
                      id="vendor-shift"
                      value={shift}
                      onChange={(e) => setShift(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-[6px] border border-[#DDD4C5] bg-white px-3 text-[14px] text-[#18181B] outline-none focus:border-[#B8110A]"
                    >
                      <option value="day">Day (8:00 AM – 3:00 PM)</option>
                      <option value="evening">Evening (4:00 PM – 11:00 PM)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="vendor-venue"
                    className="block text-[14px] leading-5 font-medium text-[#18181B]"
                  >
                    Wedding Hall / Event Location (Optional)
                  </label>
                  <input
                    id="vendor-venue"
                    type="text"
                    placeholder="e.g. Swarnim Mandap Mahal, Kathmandu"
                    value={venueName}
                    onChange={(e) => setVenueName(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-[6px] border border-[#DDD4C5] bg-white px-3 text-[14px] text-[#18181B] outline-none focus:border-[#B8110A]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="vendor-notes"
                    className="block text-[14px] leading-5 font-medium text-[#18181B]"
                  >
                    Notes / Styling Requirements
                  </label>
                  <textarea
                    id="vendor-notes"
                    rows={2}
                    placeholder="Pre-wedding shoot timing, bridal trial date, saree draping..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="mt-1.5 w-full rounded-[6px] border border-[#DDD4C5] bg-white p-2.5 text-[14px] text-[#18181B] outline-none focus:border-[#B8110A]"
                  />
                </div>

                <div className="flex items-center justify-between border-t border-[#DDD4C5] pt-4 text-[14px]">
                  <span className="text-[#52525B]">Estimated Package Fee</span>
                  <span className="tabular-nums text-[18px] font-semibold text-[#18181B]">
                    {formatNpr(selectedVendor.package_price_npr)}
                  </span>
                </div>

                <Button type="submit" disabled={submitting} className="w-full">
                  {submitting ? "Submitting..." : "Confirm Reservation Request"}
                </Button>
              </form>
            )}
          </div>
        </div>
      )}

      {editModal.open && isOwnerOrAdmin && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[10px] border border-[#DDD4C5] bg-white shadow-[0_12px_32px_rgba(24,24,27,0.12)]">
            <div className="flex items-start justify-between gap-4 border-b border-[#DDD4C5] bg-[#F4EFE6] px-6 py-4">
              <div>
                <p className="text-[14px] text-[#52525B]">Owner / Admin Feature Editor</p>
                <h2 className="font-['Newsreader',Georgia,serif] text-[24px] leading-8 font-semibold text-[#18181B]">
                  {editModal.id
                    ? "Edit Photographer / Makeup Features"
                    : "Add Photographer or Makeup Artist"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditModal({ open: false, id: null })}
                className="min-h-10 cursor-pointer rounded-[6px] border border-[#DDD4C5] bg-white px-3 text-[14px] font-medium text-[#18181B] hover:border-[#18181B]"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4 p-6">
              {editError && <Alert type="error">{editError}</Alert>}

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-[14px] font-medium text-[#18181B]">
                    Category
                  </label>
                  <select
                    value={editForm.category}
                    onChange={(e) =>
                      setEditForm({ ...editForm, category: e.target.value })
                    }
                    className="mt-1.5 h-11 w-full rounded-[6px] border border-[#DDD4C5] bg-white px-3 text-[14px]"
                  >
                    <option value="photographer">Wedding Photographer</option>
                    <option value="makeup">Bridal Makeup Artist</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[14px] font-medium text-[#18181B]">
                    Studio / Artist Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.name}
                    onChange={(e) =>
                      setEditForm({ ...editForm, name: e.target.value })
                    }
                    className="mt-1.5 h-11 w-full rounded-[6px] border border-[#DDD4C5] bg-white px-3 text-[14px]"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-[14px] font-medium text-[#18181B]">
                    City
                  </label>
                  <select
                    value={editForm.city}
                    onChange={(e) =>
                      setEditForm({ ...editForm, city: e.target.value })
                    }
                    className="mt-1.5 h-11 w-full rounded-[6px] border border-[#DDD4C5] bg-white px-3 text-[14px]"
                  >
                    <option value="Kathmandu">Kathmandu</option>
                    <option value="Lalitpur">Lalitpur</option>
                    <option value="Pokhara">Pokhara</option>
                    <option value="Bhaktapur">Bhaktapur</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[14px] font-medium text-[#18181B]">
                    Package Rate (NPR)
                  </label>
                  <input
                    type="number"
                    min={1000}
                    required
                    value={editForm.packagePriceNpr}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        packagePriceNpr: Number(e.target.value),
                      })
                    }
                    className="mt-1.5 h-11 w-full rounded-[6px] border border-[#DDD4C5] bg-white px-3 tabular-nums text-[14px]"
                  />
                </div>

                <div>
                  <label className="block text-[14px] font-medium text-[#18181B]">
                    Experience (Years)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={editForm.experienceYears}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        experienceYears: Number(e.target.value),
                      })
                    }
                    className="mt-1.5 h-11 w-full rounded-[6px] border border-[#DDD4C5] bg-white px-3 tabular-nums text-[14px]"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[14px] font-medium text-[#18181B]">
                    Specialty
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.specialty}
                    onChange={(e) =>
                      setEditForm({ ...editForm, specialty: e.target.value })
                    }
                    className="mt-1.5 h-11 w-full rounded-[6px] border border-[#DDD4C5] bg-white px-3 text-[14px]"
                  />
                </div>

                <div>
                  <label className="block text-[14px] font-medium text-[#18181B]">
                    Contact Phone
                  </label>
                  <input
                    type="text"
                    value={editForm.contactPhone}
                    onChange={(e) =>
                      setEditForm({ ...editForm, contactPhone: e.target.value })
                    }
                    className="mt-1.5 h-11 w-full rounded-[6px] border border-[#DDD4C5] bg-white px-3 text-[14px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[14px] font-medium text-[#18181B]">
                  Deliverables / Included Features
                </label>
                <input
                  type="text"
                  required
                  value={editForm.deliverables}
                  onChange={(e) =>
                    setEditForm({ ...editForm, deliverables: e.target.value })
                  }
                  className="mt-1.5 h-11 w-full rounded-[6px] border border-[#DDD4C5] bg-white px-3 text-[14px]"
                />
              </div>

              <div>
                <label className="block text-[14px] font-medium text-[#18181B]">
                  Portfolio Image URL
                </label>
                <input
                  type="text"
                  value={editForm.imageUrl}
                  onChange={(e) =>
                    setEditForm({ ...editForm, imageUrl: e.target.value })
                  }
                  className="mt-1.5 h-11 w-full rounded-[6px] border border-[#DDD4C5] bg-white px-3 text-[14px]"
                />
              </div>

              <div>
                <label className="block text-[14px] font-medium text-[#18181B]">
                  Artist / Studio Bio
                </label>
                <textarea
                  rows={3}
                  value={editForm.bio}
                  onChange={(e) =>
                    setEditForm({ ...editForm, bio: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-[6px] border border-[#DDD4C5] bg-white p-2.5 text-[14px]"
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-[#DDD4C5] pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditModal({ open: false, id: null })}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={savingEdit}>
                  {savingEdit
                    ? "Saving..."
                    : editModal.id
                      ? "Save Features"
                      : "Create Listing"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
