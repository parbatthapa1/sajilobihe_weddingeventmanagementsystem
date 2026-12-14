import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import BookingModal from "../components/landing/BookingModal";
import { apiRequest, formatNpr } from "../utils/api";

export default function VenueDetail() {
  const { id } = useParams();
  const [venue, setVenue] = useState(null);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openModal, setOpenModal] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest(`/api/venues/${id}`)
      .then((data) => {
        if (active) {
          setVenue(data.venue);
          setBookedSlots(data.bookedSlots || []);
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
      <Container className="py-16 text-center text-sm text-stone-500">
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
    <section className="bg-[#faf7f2] py-10 sm:py-14">
      <Container>
        <div className="mb-4 text-xs font-medium text-stone-500">
          <Link to="/" className="hover:text-brand-700">
            Home
          </Link>{" "}
          &gt;{" "}
          <Link to="/venues" className="hover:text-brand-700">
            Venues
          </Link>{" "}
          &gt; <span className="text-stone-900">{venue.name}</span>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-xs">
              <div className="relative h-72 sm:h-96">
                <img
                  src={venue.image_url}
                  alt={venue.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                <div className="absolute bottom-5 left-6 right-6 text-white">
                  <span className="inline-block rounded-full bg-emerald-600/90 px-3 py-1 text-xs font-semibold">
                    ✓ {venue.badge}
                  </span>
                  <h1 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">
                    {venue.name}
                  </h1>
                  <p className="mt-1 text-sm text-stone-200">
                    📍 {venue.address} · ★ {venue.rating} ({venue.review_count}{" "}
                    reviews)
                  </p>
                </div>
              </div>

              <div className="p-6">
                <h2 className="font-serif text-xl font-bold text-stone-900">
                  Overview &amp; Event Specifications
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-stone-600 sm:text-base">
                  {venue.description}
                </p>

                <div className="mt-6 grid gap-4 rounded-2xl bg-stone-50 p-4 sm:grid-cols-3">
                  <div>
                    <p className="text-xs font-semibold text-stone-500">
                      Guest Capacity
                    </p>
                    <p className="mt-0.5 text-base font-bold text-stone-900">
                      {venue.capacity_min} – {venue.capacity_max}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-stone-500">
                      Parking Logistics
                    </p>
                    <p className="mt-0.5 text-base font-bold text-stone-900">
                      {venue.parking_capacity}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-stone-500">
                      Catering Style
                    </p>
                    <p className="mt-0.5 text-base font-bold text-stone-900">
                      {venue.catering_style}
                    </p>
                  </div>
                </div>

                {Array.isArray(venue.amenities) &&
                  venue.amenities.length > 0 && (
                    <div className="mt-6">
                      <h3 className="text-xs font-bold tracking-wider text-stone-500 uppercase">
                        Included Amenities
                      </h3>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {venue.amenities.map((a) => (
                          <span
                            key={a}
                            className="rounded-full border border-stone-200 bg-white px-3 py-1 text-xs font-semibold text-stone-700"
                          >
                            ✓ {a}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <Card>
              <p className="text-xs font-bold tracking-wider text-brand-700 uppercase">
                Transparent Tariff
              </p>
              <p className="mt-2 font-serif text-3xl font-bold text-stone-900">
                {formatNpr(venue.base_price_npr)}
                <span className="text-sm font-normal text-stone-500">
                  {" "}
                  / day base
                </span>
              </p>
              <p className="mt-1 text-sm text-stone-600">
                Catering from{" "}
                <strong>{formatNpr(venue.price_per_plate_npr)}</strong> / plate
              </p>

              <Button
                type="button"
                className="mt-5 w-full"
                onClick={() => setOpenModal(true)}
              >
                Check Muhurat Slots &amp; Book
              </Button>

              <div className="mt-5 border-t border-stone-100 pt-4">
                <p className="text-xs font-bold text-stone-700">
                  Upcoming Locked / Pending Dates
                </p>
                {bookedSlots.length === 0 ? (
                  <p className="mt-1.5 text-xs text-emerald-700">
                    All upcoming dates are currently open!
                  </p>
                ) : (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {bookedSlots.map((slot, i) => (
                      <span
                        key={`${slot.event_date}-${slot.shift}-${i}`}
                        className="rounded bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-900 ring-1 ring-amber-200"
                      >
                        {slot.event_date} ({slot.shift}) · {slot.status}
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
