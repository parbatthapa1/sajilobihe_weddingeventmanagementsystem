import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import BookingModal from "../components/landing/BookingModal";
import { apiRequest, formatNpr } from "../utils/api";
import { useAuth } from "../context/useAuth";

export default function VenueDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const isOwnerOrAdmin = user?.role === "owner" || user?.role === "admin";
  const [venue, setVenue] = useState(null);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openModal, setOpenModal] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest(`/api/venues/${id}`),
      apiRequest(`/api/reviews?venueId=${id}`),
    ])
      .then(([venueData, reviewData]) => {
        if (active) {
          setVenue(venueData.venue);
          setBookedSlots(venueData.bookedSlots || []);
          setReviews(reviewData.reviews || []);
          setError("");
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Venue not found");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <Container className="py-16 text-center text-sm text-slate-500">
        Loading venue details...
      </Container>
    );
  }

  if (error || !venue) {
    return (
      <Container className="py-16">
        <Alert type="error">{error || "Venue not found"}</Alert>
        <Button as={Link} to="/venues" className="mt-4">
          Back to Explore Venues
        </Button>
      </Container>
    );
  }

  return (
    <section className="py-10">
      <Container>
        <div className="mb-4 text-xs font-medium text-slate-500">
          <Link to="/" className="hover:text-brand-600">
            Home
          </Link>{" "}
          /{" "}
          <Link to="/venues" className="hover:text-brand-600">
            Venues
          </Link>{" "}
          / <span className="text-slate-900">{venue.name}</span>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="relative h-72 sm:h-88">
                <img
                  src={venue.image_url}
                  alt={venue.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/20 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <span className="inline-block rounded bg-emerald-600 px-2.5 py-0.5 text-xs font-semibold">
                    {venue.badge}
                  </span>
                  <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
                    {venue.name}
                  </h1>
                  <p className="mt-1 text-sm text-slate-200">
                    {venue.address} | Rating: {venue.rating} ({venue.review_count}{" "}
                    reviews)
                  </p>
                </div>
              </div>

              <div className="p-6">
                <h2 className="text-lg font-bold text-slate-900">
                  Overview &amp; Specifications
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {venue.description}
                </p>

                <div className="mt-5 grid gap-3 rounded-lg bg-slate-50 p-4 sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-slate-500">Guest Capacity</p>
                    <p className="mt-0.5 text-sm font-bold text-slate-900">
                      {venue.capacity_min} - {venue.capacity_max}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Parking</p>
                    <p className="mt-0.5 text-sm font-bold text-slate-900">
                      {venue.parking_capacity}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Catering</p>
                    <p className="mt-0.5 text-sm font-bold text-slate-900">
                      {venue.catering_style}
                    </p>
                  </div>
                </div>

                {Array.isArray(venue.amenities) &&
                  venue.amenities.length > 0 && (
                    <div className="mt-5">
                      <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                        Amenities
                      </h3>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {venue.amenities.map((a) => (
                          <span
                            key={a}
                            className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                          >
                            {a}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
              </div>
            </div>

            <Card>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-slate-900">
                  Client Reviews ({reviews.length})
                </h2>
                <Link
                  to="/reviews"
                  className="text-xs font-semibold text-brand-600 hover:underline"
                >
                  Write or Manage Reviews
                </Link>
              </div>
              {reviews.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">
                  No reviews yet for this venue.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {reviews.map((r) => (
                    <div
                      key={r.id}
                      className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-sm"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold text-slate-900">{r.title}</p>
                        <span className="tabular-nums text-xs text-slate-600">
                          Rating: {r.rating} / 5
                        </span>
                      </div>
                      <p className="mt-1 text-slate-600">{r.comment}</p>
                      <p className="mt-1.5 text-xs text-slate-500">
                        By {r.author_name} ({r.author_role})
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          <div className="space-y-5">
            <Card>
              <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase">
                Pricing Summary
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {formatNpr(venue.base_price_npr)}
                <span className="text-sm font-normal text-slate-500">
                  {" "}
                  / day base
                </span>
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Catering from{" "}
                <strong>{formatNpr(venue.price_per_plate_npr)}</strong> / plate
              </p>

              {isOwnerOrAdmin ? (
                <Button as={Link} to="/dashboard" className="mt-5 w-full">
                  Manage in Owner Portal
                </Button>
              ) : (
                <Button
                  type="button"
                  className="mt-5 w-full"
                  onClick={() => setOpenModal(true)}
                >
                  Check Slots &amp; Book
                </Button>
              )}

              <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="text-xs font-semibold text-slate-700">
                  Upcoming Locked / Pending Dates
                </p>
                {bookedSlots.length === 0 ? (
                  <p className="mt-1.5 text-xs text-emerald-700">
                    All upcoming dates are currently open.
                  </p>
                ) : (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {bookedSlots.map((slot, i) => (
                      <span
                        key={`${slot.event_date}-${slot.shift}-${i}`}
                        className="rounded border border-amber-200 bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-900"
                      >
                        {slot.event_date} ({slot.shift}) - {slot.status}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </Container>

      {openModal && (
        <BookingModal venue={venue} onClose={() => setOpenModal(false)} />
      )}
    </section>
  );
}
