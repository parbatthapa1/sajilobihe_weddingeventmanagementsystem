import { useState } from "react";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Alert from "../ui/Alert";
import { apiRequest, apiUpload } from "../../utils/api";

const STYLES = [
  "Palace Banquets",
  "Lawn & Open Gardens",
  "Heritage Resorts",
  "Luxury Party Palaces",
];

const AMENITY_OPTIONS = [
  "In-house Catering",
  "Parking 200+ Cars",
  "Bridal Suite Included",
  "Centrally AC",
  "Alcohol Permitted",
];

export default function VenueFormModal({ initialVenue = null, onClose, onSaved }) {
  const isEditing = Boolean(initialVenue?.id);

  const [form, setForm] = useState({
    name: initialVenue?.name || "",
    city: initialVenue?.city || "Kathmandu",
    address: initialVenue?.address || "",
    style: initialVenue?.style || "Palace Banquets",
    description: initialVenue?.description || "",
    capacityMin: initialVenue?.capacity_min || 300,
    capacityMax: initialVenue?.capacity_max || 800,
    basePriceNpr: initialVenue?.base_price_npr || 150000,
    pricePerPlateNpr: initialVenue?.price_per_plate_npr || 1400,
    parkingCapacity: initialVenue?.parking_capacity || "150 Cars",
    cateringStyle: initialVenue?.catering_style || "Newari & Continental Buffet",
    amenities: Array.isArray(initialVenue?.amenities)
      ? initialVenue.amenities
      : ["In-house Catering", "Bridal Suite Included", "Centrally AC"],
    highlights: Array.isArray(initialVenue?.highlights)
      ? initialVenue.highlights.join(", ")
      : "Verified Hall, Event Ready",
    imageUrl: initialVenue?.image_url || "",
  });

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);

  async function handleImageFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setUploadingImg(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await apiUpload("/api/upload/venue", fd, "POST");
      setForm((prev) => ({ ...prev, imageUrl: res.fileUrl }));
    } catch (err) {
      setError(err.message || "Could not upload venue image");
    } finally {
      setUploadingImg(false);
    }
  }

  function toggleAmenity(amenity) {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const payload = {
      name: form.name.trim(),
      city: form.city.trim(),
      address: form.address.trim(),
      style: form.style,
      description: form.description.trim(),
      capacityMin: Number(form.capacityMin),
      capacityMax: Number(form.capacityMax),
      basePriceNpr: Number(form.basePriceNpr),
      pricePerPlateNpr: Number(form.pricePerPlateNpr),
      parkingCapacity: form.parkingCapacity.trim(),
      cateringStyle: form.cateringStyle.trim(),
      amenities: form.amenities,
      highlights: form.highlights
        .split(",")
        .map((h) => h.trim())
        .filter(Boolean),
      imageUrl: form.imageUrl.trim(),
    };

    try {
      const data = isEditing
        ? await apiRequest(`/api/venues/${initialVenue.id}`, {
            method: "PUT",
            body: JSON.stringify(payload),
          })
        : await apiRequest("/api/venues", {
            method: "POST",
            body: JSON.stringify(payload),
          });
      onSaved(data);
    } catch (err) {
      setError(err.message || "Could not save venue");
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
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-4">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-brand-600 uppercase">
              {isEditing ? "Edit Venue" : "Add New Venue"}
            </p>
            <h2 className="text-lg font-bold text-slate-900">
              {isEditing ? initialVenue.name : "Create Wedding Venue Listing"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-4 p-6 sm:grid-cols-2">
          {error && (
            <div className="sm:col-span-2">
              <Alert type="error">{error}</Alert>
            </div>
          )}

          <Input
            id="vf-name"
            label="Venue Name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Input
            id="vf-city"
            label="City / District"
            required
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
          />
          <Input
            id="vf-address"
            label="Full Address"
            required
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="vf-style"
              className="text-sm font-medium text-slate-700"
            >
              Venue Style
            </label>
            <select
              id="vf-style"
              value={form.style}
              onChange={(e) => setForm({ ...form, style: e.target.value })}
              className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-brand-600"
            >
              {STYLES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <Input
            id="vf-cmin"
            type="number"
            label="Minimum Capacity"
            required
            value={form.capacityMin}
            onChange={(e) => setForm({ ...form, capacityMin: e.target.value })}
          />
          <Input
            id="vf-cmax"
            type="number"
            label="Maximum Capacity"
            required
            value={form.capacityMax}
            onChange={(e) => setForm({ ...form, capacityMax: e.target.value })}
          />
          <Input
            id="vf-base"
            type="number"
            label="Base Hall Charge (NPR)"
            required
            value={form.basePriceNpr}
            onChange={(e) => setForm({ ...form, basePriceNpr: e.target.value })}
          />
          <Input
            id="vf-plate"
            type="number"
            label="Price Per Plate (NPR)"
            required
            value={form.pricePerPlateNpr}
            onChange={(e) =>
              setForm({ ...form, pricePerPlateNpr: e.target.value })
            }
          />
          <Input
            id="vf-parking"
            label="Parking Capacity"
            value={form.parkingCapacity}
            onChange={(e) =>
              setForm({ ...form, parkingCapacity: e.target.value })
            }
          />
          <Input
            id="vf-catering"
            label="Catering Style"
            value={form.cateringStyle}
            onChange={(e) =>
              setForm({ ...form, cateringStyle: e.target.value })
            }
          />

          <div className="sm:col-span-2">
            <label
              htmlFor="vf-upload"
              className="block text-sm font-medium text-slate-700"
            >
              Upload Venue Image (Admin / Owner File Upload)
            </label>
            <div className="mt-1.5 flex flex-wrap items-center gap-3">
              {form.imageUrl && (
                <img
                  src={form.imageUrl}
                  alt="Venue preview"
                  className="h-14 w-24 rounded-lg border border-slate-200 object-cover"
                />
              )}
              <input
                id="vf-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleImageFileUpload}
                className="block flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700"
              />
            </div>
            {uploadingImg && (
              <p className="mt-1 text-xs text-brand-600">
                Uploading venue image...
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <Input
              id="vf-highlights"
              label="Highlights (comma-separated)"
              value={form.highlights}
              onChange={(e) => setForm({ ...form, highlights: e.target.value })}
            />
          </div>

          <div className="sm:col-span-2">
            <p className="text-sm font-medium text-slate-700">Amenities</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {AMENITY_OPTIONS.map((a) => {
                const checked = form.amenities.includes(a);
                return (
                  <button
                    key={a}
                    type="button"
                    onClick={() => toggleAmenity(a)}
                    className={`cursor-pointer rounded-md border px-3 py-1 text-xs font-medium ${
                      checked
                        ? "border-brand-600 bg-brand-600 text-white"
                        : "border-slate-200 bg-slate-50 text-slate-700"
                    }`}
                  >
                    {a}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="vf-desc"
              className="block text-sm font-medium text-slate-700"
            >
              Description
            </label>
            <textarea
              id="vf-desc"
              required
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="mt-1.5 w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-brand-600"
            />
          </div>

          <div className="flex justify-end gap-3 sm:col-span-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Publish Venue"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
