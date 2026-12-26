import { useState } from "react";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { apiRequest } from "../utils/api";

const PARTNER_TYPES = [
  "Banquet Hall / Palace Venue",
  "Wedding Photographer / Videographer",
  "Bridal Makeup Artist / Beauty Studio",
  "Catering & Samay Baji Team",
  "Dress & Attire Boutique",
  "Panche Baja / Music & DJ",
  "Pandit / Rituals / Mandap Decor",
];

export default function PartnerJoin() {
  const [form, setForm] = useState({
    businessName: "",
    partnerType: PARTNER_TYPES[0],
    city: "Kathmandu",
    contactPhone: "",
    contactEmail: "",
    basePriceNpr: "",
    details: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      const data = await apiRequest("/api/extras/join", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setSuccess(
        data.message ||
          "Application received! Our onboarding team will review your listing.",
      );
      setForm({
        businessName: "",
        partnerType: PARTNER_TYPES[0],
        city: "Kathmandu",
        contactPhone: "",
        contactEmail: "",
        basePriceNpr: "",
        details: "",
      });
    } catch (err) {
      setError(err.message || "Could not submit application");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="py-12 sm:py-16">
      <Container className="max-w-3xl">
        <div className="rounded-[10px] border border-[#DDD4C5] bg-white p-6 sm:p-10">
          <h1 className="font-['Newsreader',Georgia,serif] text-[28px] leading-9 font-semibold tracking-[-0.02em] text-[#18181B] sm:text-[40px] sm:leading-[48px]">
            List Your Venue or Wedding Service
          </h1>
          <p className="mt-3 text-[16px] leading-6 text-[#52525B]">
            Operate a banquet palace, photography crew, bridal studio, dress
            boutique, or panche baja troupe? Submit your details for Admin
            review and onboarding.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {error && <Alert type="error">{error}</Alert>}
            {success && <Alert type="success">{success}</Alert>}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="join-name"
                  className="block text-[14px] font-medium text-[#18181B]"
                >
                  Business / Studio Name
                </label>
                <input
                  id="join-name"
                  type="text"
                  required
                  placeholder="e.g. Patan Darbar Banquet"
                  value={form.businessName}
                  onChange={(e) =>
                    setForm({ ...form, businessName: e.target.value })
                  }
                  className="mt-1.5 h-12 w-full rounded-[6px] border border-[#DDD4C5] bg-[#F4EFE6] px-3 text-[15px]"
                />
              </div>

              <div>
                <label
                  htmlFor="join-type"
                  className="block text-[14px] font-medium text-[#18181B]"
                >
                  Service Category
                </label>
                <select
                  id="join-type"
                  value={form.partnerType}
                  onChange={(e) =>
                    setForm({ ...form, partnerType: e.target.value })
                  }
                  className="mt-1.5 h-12 w-full rounded-[6px] border border-[#DDD4C5] bg-[#F4EFE6] px-3 text-[15px]"
                >
                  {PARTNER_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="join-city"
                  className="block text-[14px] font-medium text-[#18181B]"
                >
                  Primary City
                </label>
                <select
                  id="join-city"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="mt-1.5 h-12 w-full rounded-[6px] border border-[#DDD4C5] bg-[#F4EFE6] px-3 text-[15px]"
                >
                  <option value="Kathmandu">Kathmandu</option>
                  <option value="Lalitpur">Lalitpur</option>
                  <option value="Pokhara">Pokhara</option>
                  <option value="Bhaktapur">Bhaktapur</option>
                  <option value="Other">Other Nepal City</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="join-phone"
                  className="block text-[14px] font-medium text-[#18181B]"
                >
                  Contact Phone
                </label>
                <input
                  id="join-phone"
                  type="tel"
                  required
                  placeholder="+977 9841000000"
                  value={form.contactPhone}
                  onChange={(e) =>
                    setForm({ ...form, contactPhone: e.target.value })
                  }
                  className="mt-1.5 h-12 w-full rounded-[6px] border border-[#DDD4C5] bg-[#F4EFE6] px-3 text-[15px]"
                />
              </div>

              <div>
                <label
                  htmlFor="join-price"
                  className="block text-[14px] font-medium text-[#18181B]"
                >
                  Starting Rate (NPR)
                </label>
                <input
                  id="join-price"
                  type="number"
                  min={0}
                  placeholder="e.g. 45000"
                  value={form.basePriceNpr}
                  onChange={(e) =>
                    setForm({ ...form, basePriceNpr: e.target.value })
                  }
                  className="mt-1.5 h-12 w-full rounded-[6px] border border-[#DDD4C5] bg-[#F4EFE6] px-3 tabular-nums text-[15px]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="join-email"
                className="block text-[14px] font-medium text-[#18181B]"
              >
                Business Email
              </label>
              <input
                id="join-email"
                type="email"
                required
                placeholder="contact@yourstudio.com"
                value={form.contactEmail}
                onChange={(e) =>
                  setForm({ ...form, contactEmail: e.target.value })
                }
                className="mt-1.5 h-12 w-full rounded-[6px] border border-[#DDD4C5] bg-[#F4EFE6] px-3 text-[15px]"
              />
            </div>

            <div>
              <label
                htmlFor="join-details"
                className="block text-[14px] font-medium text-[#18181B]"
              >
                Capacity, Deliverables &amp; Address Details
              </label>
              <textarea
                id="join-details"
                rows={4}
                required
                placeholder="Share hall guest capacity, street address, or package deliverables..."
                value={form.details}
                onChange={(e) => setForm({ ...form, details: e.target.value })}
                className="mt-1.5 w-full rounded-[6px] border border-[#DDD4C5] bg-[#F4EFE6] p-3 text-[15px]"
              />
            </div>

            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? "Submitting Application..." : "Submit Partner Listing"}
            </Button>
          </form>
        </div>
      </Container>
    </section>
  );
}
