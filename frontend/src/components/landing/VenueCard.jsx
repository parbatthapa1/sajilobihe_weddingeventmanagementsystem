import { Link } from "react-router-dom";
import Button from "../ui/Button";
import { formatNpr } from "../../utils/api";

export default function VenueCard({ venue, onBookClick }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs transition-shadow hover:shadow-md">
      <div className="relative h-52 overflow-hidden bg-espresso-900">
        <img
          src={venue.image_url}
          alt={venue.name}
          className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="rounded-full bg-espresso-900/85 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 backdrop-blur-xs">
            ✓ {venue.badge}
          </span>
          <span className="rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-stone-900 shadow-xs">
            ★ {venue.rating} ({venue.review_count})
          </span>
        </div>

        <p className="absolute bottom-3 left-3 right-3 text-xs font-medium text-white/95">
          📍 {venue.address}
        </p>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <Link
          to={`/venues/${venue.id}`}
          className="font-serif text-xl font-bold text-stone-900 hover:text-brand-700"
        >
          {venue.name}
        </Link>
        <p className="mt-1 line-clamp-2 text-xs text-stone-600">
          {venue.description}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-stone-50 p-3 text-xs">
          <div>
            <p className="font-medium text-stone-500">Capacity</p>
            <p className="mt-0.5 font-bold text-stone-900">
              {venue.capacity_min}–{venue.capacity_max}
            </p>
          </div>
          <div>
            <p className="font-medium text-stone-500">Parking / Style</p>
            <p className="mt-0.5 truncate font-bold text-stone-900">
              {venue.parking_capacity}
            </p>
          </div>
        </div>

        {Array.isArray(venue.highlights) && venue.highlights.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {venue.highlights.slice(0, 3).map((item) => (
              <span
                key={item}
                className="rounded-md bg-brand-50 px-2 py-1 text-[11px] font-medium text-brand-700"
              >
                {item}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto flex items-end justify-between gap-2 border-t border-stone-100 pt-4 mt-5">
          <div>
            <p className="text-[11px] font-medium text-stone-500">
              Hall Base Charge
            </p>
            <p className="text-lg font-extrabold text-stone-900">
              {formatNpr(venue.base_price_npr)}
              <span className="text-xs font-normal text-stone-500"> / day</span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              className="min-h-10 px-3 text-xs"
              onClick={() => onBookClick(venue)}
            >
              Slots
            </Button>
            <Button
              type="button"
              variant="dark"
              className="min-h-10 px-3.5 text-xs"
              onClick={() => onBookClick(venue)}
            >
              Book Now
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
