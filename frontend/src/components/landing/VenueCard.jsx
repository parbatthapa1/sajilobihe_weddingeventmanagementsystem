import { Link } from "react-router-dom";
import Button from "../ui/Button";
import { formatNpr } from "../../utils/api";
import { useAuth } from "../../context/useAuth";

export default function VenueCard({ venue, onBookClick }) {
  const { user } = useAuth();
  const isOwnerOrAdmin = user?.role === "owner" || user?.role === "admin";
  return (
    <article className="flex flex-col overflow-hidden rounded-[10px] border border-[#DDD4C5] bg-white transition-[border-color,box-shadow] duration-[180ms] ease-out hover:border-[#C7BCA9] hover:shadow-[0_2px_8px_rgba(24,24,27,0.06)]">
      <Link
        to={`/venues/${venue.id}`}
        className="block aspect-[16/10] overflow-hidden border-b border-[#DDD4C5] bg-[#EAE2D4]"
      >
        <img
          src={venue.image_url}
          alt={`${venue.name} in ${venue.city}`}
          className="h-full w-full object-cover transition-transform duration-[180ms] ease-out hover:scale-[1.02]"
          loading="lazy"
        />
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <p className="text-[14px] leading-5 text-[#52525B]">
          {venue.city} · {venue.style}
        </p>

        <h3 className="mt-1 font-['Newsreader',Georgia,serif] text-[20px] leading-7 font-semibold text-[#18181B]">
          <Link
            to={`/venues/${venue.id}`}
            className="hover:underline underline-offset-4"
          >
            {venue.name}
          </Link>
        </h3>

        <p className="mt-1 text-[14px] leading-5 text-[#52525B]">
          {venue.address}
        </p>

        <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[#DDD4C5] pt-4 text-[14px] leading-5">
          <div>
            <dt className="text-[#52525B]">Guest capacity</dt>
            <dd className="mt-1 tabular-nums font-medium text-[#18181B]">
              {venue.capacity_min}–{venue.capacity_max}
            </dd>
          </div>
          <div>
            <dt className="text-[#52525B]">Parking</dt>
            <dd className="mt-1 truncate font-medium text-[#18181B]">
              {venue.parking_capacity}
            </dd>
          </div>
        </dl>

        <p className="mt-3 text-[14px] leading-5 text-[#52525B]">
          Catering: <span className="text-[#18181B]">{venue.catering_style}</span>
        </p>

        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-end justify-between gap-3 border-t border-[#DDD4C5] pt-4">
            <div>
              <p className="text-[14px] leading-5 text-[#52525B]">
                Starting base hall
              </p>
              <p className="tabular-nums text-[20px] leading-7 font-semibold text-[#18181B]">
                {formatNpr(venue.base_price_npr)}
              </p>
              <p className="tabular-nums text-[14px] leading-5 text-[#52525B]">
                {formatNpr(venue.price_per_plate_npr)} / plate
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                as={Link}
                to={`/venues/${venue.id}`}
                variant="outline"
                className="min-h-12 px-3 text-[14px]"
              >
                Details
              </Button>
              {isOwnerOrAdmin ? (
                <Button
                  as={Link}
                  to="/dashboard"
                  className="min-h-12 px-4 text-[14px]"
                >
                  Manage Venues
                </Button>
              ) : (
                <Button
                  type="button"
                  className="min-h-12 px-4 text-[14px]"
                  onClick={() => onBookClick(venue)}
                >
                  Check slot
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
