import { Link } from "react-router-dom";
import Button from "../ui/Button";
import { formatNpr } from "../../utils/api";

export default function VenueCard({ venue, onBookClick }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-shadow hover:shadow-sm">
      <div className="relative h-48 overflow-hidden bg-slate-200">
        <img
          src={venue.image_url}
          alt={venue.name}
          className="h-full w-full object-cover"
          loading="lazy"
        />
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="rounded-md bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
            {venue.badge}
          </span>
          <span className="rounded-md bg-white/95 px-2 py-0.5 text-xs font-semibold text-slate-800">
            Rating {venue.rating} ({venue.review_count})
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <Link
          to={`/venues/${venue.id}`}
          className="text-lg font-bold text-slate-900 hover:text-brand-600"
        >
          {venue.name}
        </Link>
        <p className="mt-0.5 text-xs font-medium text-slate-500">
          {venue.address}
        </p>
        <p className="mt-2 line-clamp-2 text-xs text-slate-600">
          {venue.description}
        </p>

        <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-2.5 text-xs">
          <div>
            <p className="text-slate-500">Capacity</p>
            <p className="font-semibold text-slate-900">
              {venue.capacity_min} - {venue.capacity_max}
            </p>
          </div>
          <div>
            <p className="text-slate-500">Parking</p>
            <p className="truncate font-semibold text-slate-900">
              {venue.parking_capacity}
            </p>
          </div>
        </div>

        {Array.isArray(venue.highlights) && venue.highlights.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {venue.highlights.slice(0, 3).map((item) => (
              <span
                key={item}
                className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
              >
                {item}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto flex items-end justify-between gap-2 border-t border-slate-100 pt-4 mt-4">
          <div>
            <p className="text-[11px] text-slate-500">Base Charge</p>
            <p className="text-base font-bold text-slate-900">
              {formatNpr(venue.base_price_npr)}
              <span className="text-xs font-normal text-slate-500"> / day</span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              className="min-h-9 px-3 text-xs"
              onClick={() => onBookClick(venue)}
            >
              Slots
            </Button>
            <Button
              type="button"
              className="min-h-9 px-3 text-xs"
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
