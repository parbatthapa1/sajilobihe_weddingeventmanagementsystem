import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import Input from "../components/ui/Input";
import { useAuth } from "../context/useAuth";
import { apiRequest, formatNpr } from "../utils/api";

const STATUS_BADGE = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-100 text-red-700",
  cancelled: "bg-stone-200 text-stone-700",
};

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [showAddVenue, setShowAddVenue] = useState(false);

  const [venueForm, setVenueForm] = useState({
    name: "",
    city: "Kathmandu",
    address: "",
    style: "Palace Banquets",
    description: "",
    capacityMin: 300,
    capacityMax: 800,
    basePriceNpr: 150000,
    pricePerPlateNpr: 1400,
    parkingCapacity: "150 Cars",
    cateringStyle: "Newari & Continental Buffet",
  });

  async function loadBookings() {
    setLoading(true);
    setError("");
    try {
      const data = await apiRequest("/api/bookings");
      setBookings(data.bookings || []);
      setMetrics(data.metrics || null);
    } catch (err) {
      setError(err.message || "Could not load bookings");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!user) return;
    let active = true;
    apiRequest("/api/bookings")
      .then((data) => {
        if (active) {
          setBookings(data.bookings || []);
          setMetrics(data.metrics || null);
          setError("");
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load bookings");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  if (authLoading) {
    return (
      <Container className="py-16 text-center text-stone-600">
        Checking session...
      </Container>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ message: "Please log in to access your Sajilobihe dashboard." }}
      />
    );
  }

  const isOwnerOrAdmin = user.role === "owner" || user.role === "admin";

  async function handleOwnerDecision(id, status) {
    setError("");
    setStatusMessage("");
    try {
      await apiRequest(`/api/bookings/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setStatusMessage(`Reservation #${id} marked as ${status}.`);
      await loadBookings();
    } catch (err) {
      setError(err.message || "Could not update booking status");
    }
  }

  async function handleCancelBooking(id) {
    setError("");
    setStatusMessage("");
    try {
      await apiRequest(`/api/bookings/${id}/cancel`, {
        method: "PATCH",
      });
      setStatusMessage("Booking cancelled.");
      await loadBookings();
    } catch (err) {
      setError(err.message || "Could not cancel booking");
    }
  }

  async function handleCreateVenue(e) {
    e.preventDefault();
    setError("");
    setStatusMessage("");
    try {
      const data = await apiRequest("/api/venues", {
        method: "POST",
        body: JSON.stringify({
          ...venueForm,
          amenities: ["In-house Catering", "Bridal Suite Included", "Centrally AC"],
          highlights: ["Verified Hall", "Muhurat Ready"],
        }),
      });
      setStatusMessage(`Venue "${data.venue.name}" added to Sajilobihe!`);
      setShowAddVenue(false);
      setVenueForm({
        name: "",
        city: "Kathmandu",
        address: "",
        style: "Palace Banquets",
        description: "",
        capacityMin: 300,
        capacityMax: 800,
        basePriceNpr: 150000,
        pricePerPlateNpr: 1400,
        parkingCapacity: "150 Cars",
        cateringStyle: "Newari & Continental Buffet",
      });
    } catch (err) {
      setError(err.message || "Failed to list venue");
    }
  }

  return (
    <section className="py-10 sm:py-14">
      <Container>
        <div className="flex flex-col justify-between gap-4 rounded-2xl bg-espresso-900 p-6 text-white sm:flex-row sm:items-center sm:p-8">
          <div>
            <span className="inline-block rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold tracking-wider text-amber-300 uppercase">
              {isOwnerOrAdmin ? "Venue Owner Portal" : "Client Wedding Portal"}
            </span>
            <h1 className="mt-2 font-serif text-2xl font-bold sm:text-3xl">
              Namaste, {user.name}
            </h1>
            <p className="mt-1 text-sm text-stone-300">
              {user.email} · Role:{" "}
              <span className="font-semibold capitalize">{user.role}</span> ·
              Terms accepted:{" "}
              <span className="text-emerald-300">
                {user.terms_accepted ? "Verified" : "Pending"}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {isOwnerOrAdmin && (
              <Button
                type="button"
                variant="primary"
                onClick={() => setShowAddVenue(!showAddVenue)}
              >
                {showAddVenue ? "Close Venue Form" : "+ List New Venue"}
              </Button>
            )}
            <Button as={Link} to="/" variant="light">
              Browse Venues
            </Button>
          </div>
        </div>

        {error && (
          <div className="mt-6">
            <Alert type="error">{error}</Alert>
          </div>
        )}
        {statusMessage && (
          <div className="mt-6">
            <Alert type="success">{statusMessage}</Alert>
          </div>
        )}

        {/* Owner Metrics (Matching PDF Figure 3) */}
        {isOwnerOrAdmin && metrics && (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <p className="text-xs font-bold text-stone-500 uppercase">
                Total Confirmed Revenue
              </p>
              <p className="mt-2 font-serif text-2xl font-bold text-stone-900">
                {formatNpr(metrics.totalConfirmedRevenue)}
              </p>
            </Card>
            <Card>
              <p className="text-xs font-bold text-stone-500 uppercase">
                Active Confirmed Bookings
              </p>
              <p className="mt-2 font-serif text-2xl font-bold text-emerald-700">
                {metrics.activeConfirmedCount} Dates Locked
              </p>
            </Card>
            <Card>
              <p className="text-xs font-bold text-stone-500 uppercase">
                Pending Reservations
              </p>
              <p className="mt-2 font-serif text-2xl font-bold text-amber-700">
                {metrics.pendingCount} Inquiries
              </p>
            </Card>
            <Card>
              <p className="text-xs font-bold text-stone-500 uppercase">
                Escrow Advance Total
              </p>
              <p className="mt-2 font-serif text-2xl font-bold text-stone-900">
                {formatNpr(metrics.totalAdvanceEscrow)}
              </p>
            </Card>
          </div>
        )}

        {/* Owner Add Venue Form */}
        {isOwnerOrAdmin && showAddVenue && (
          <Card className="mt-6">
            <h2 className="font-serif text-xl font-bold text-stone-900">
              List a New Wedding Venue
            </h2>
            <form
              onSubmit={handleCreateVenue}
              className="mt-4 grid gap-4 sm:grid-cols-2"
            >
              <Input
                id="v-name"
                label="Venue Name"
                required
                value={venueForm.name}
                onChange={(e) =>
                  setVenueForm({ ...venueForm, name: e.target.value })
                }
              />
              <Input
                id="v-city"
                label="City / District"
                required
                value={venueForm.city}
                onChange={(e) =>
                  setVenueForm({ ...venueForm, city: e.target.value })
                }
              />
              <Input
                id="v-address"
                label="Full Address"
                required
                value={venueForm.address}
                onChange={(e) =>
                  setVenueForm({ ...venueForm, address: e.target.value })
                }
              />
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-stone-700">
                  Venue Style
                </label>
                <select
                  value={venueForm.style}
                  onChange={(e) =>
                    setVenueForm({ ...venueForm, style: e.target.value })
                  }
                  className="min-h-11 rounded-lg border border-stone-300 px-3 text-sm"
                >
                  <option>Palace Banquets</option>
                  <option>Lawn &amp; Open Gardens</option>
                  <option>Heritage Resorts</option>
                  <option>Luxury Party Palaces</option>
                </select>
              </div>
              <Input
                id="v-cmin"
                type="number"
                label="Minimum Capacity"
                required
                value={venueForm.capacityMin}
                onChange={(e) =>
                  setVenueForm({ ...venueForm, capacityMin: e.target.value })
                }
              />
              <Input
                id="v-cmax"
                type="number"
                label="Maximum Capacity"
                required
                value={venueForm.capacityMax}
                onChange={(e) =>
                  setVenueForm({ ...venueForm, capacityMax: e.target.value })
                }
              />
              <Input
                id="v-base"
                type="number"
                label="Base Hall Charge (NPR)"
                required
                value={venueForm.basePriceNpr}
                onChange={(e) =>
                  setVenueForm({ ...venueForm, basePriceNpr: e.target.value })
                }
              />
              <Input
                id="v-plate"
                type="number"
                label="Price Per Plate (NPR)"
                required
                value={venueForm.pricePerPlateNpr}
                onChange={(e) =>
                  setVenueForm({
                    ...venueForm,
                    pricePerPlateNpr: e.target.value,
                  })
                }
              />
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-stone-700">
                  Description
                </label>
                <textarea
                  required
                  rows={2}
                  value={venueForm.description}
                  onChange={(e) =>
                    setVenueForm({ ...venueForm, description: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-lg border border-stone-300 p-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <Button type="submit">Publish Venue</Button>
              </div>
            </form>
          </Card>
        )}

        {/* Bookings List */}
        <Card className="mt-6">
          <div className="flex items-center justify-between gap-4 border-b border-stone-200 pb-4">
            <h2 className="font-serif text-xl font-bold text-stone-900">
              {isOwnerOrAdmin
                ? "Incoming Reservation Requests"
                : "My Venue Reservations"}
            </h2>
            <span className="text-xs font-semibold text-stone-500">
              {bookings.length} total
            </span>
          </div>

          {loading ? (
            <p className="py-8 text-center text-sm text-stone-500">
              Loading reservations...
            </p>
          ) : bookings.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-stone-600">No reservations found yet.</p>
              <Button as={Link} to="/" className="mt-4">
                Explore Wedding Venues
              </Button>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-stone-100">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="flex flex-col justify-between gap-4 py-4 md:flex-row md:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-stone-500">
                        {b.booking_code}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${
                          STATUS_BADGE[b.status] || "bg-stone-100 text-stone-700"
                        }`}
                      >
                        {b.status}
                      </span>
                    </div>
                    <h3 className="mt-1 font-serif text-lg font-bold text-stone-900">
                      {b.venue_name}
                    </h3>
                    <p className="text-sm text-stone-600">
                      {b.event_type} · {b.event_date_str} ({b.shift} shift) ·{" "}
                      {b.guest_count} guests
                    </p>
                    {isOwnerOrAdmin && b.client_name && (
                      <p className="mt-0.5 text-xs text-stone-500">
                        Client: {b.client_name} ({b.client_email}
                        {b.client_phone ? ` · ${b.client_phone}` : ""})
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col items-start gap-2 md:items-end">
                    <div className="text-sm md:text-right">
                      <p className="font-bold text-stone-900">
                        Total: {formatNpr(b.total_amount_npr)}
                      </p>
                      <p className="text-xs text-brand-700">
                        20% Advance Escrow: {formatNpr(b.advance_amount_npr)}
                      </p>
                    </div>

                    {isOwnerOrAdmin && b.status === "pending" && (
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          className="min-h-9 px-3 text-xs"
                          onClick={() => handleOwnerDecision(b.id, "approved")}
                        >
                          Approve
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          className="min-h-9 border-red-300 px-3 text-xs text-red-700 hover:bg-red-50"
                          onClick={() => handleOwnerDecision(b.id, "rejected")}
                        >
                          Reject
                        </Button>
                      </div>
                    )}

                    {!isOwnerOrAdmin &&
                      (b.status === "pending" || b.status === "approved") && (
                        <Button
                          type="button"
                          variant="outline"
                          className="min-h-9 border-stone-300 px-3 text-xs text-stone-700"
                          onClick={() => handleCancelBooking(b.id)}
                        >
                          Cancel Request
                        </Button>
                      )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </Container>
    </section>
  );
}
