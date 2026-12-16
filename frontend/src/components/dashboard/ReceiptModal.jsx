import Button from "../ui/Button";
import { formatNpr } from "../../utils/api";

export default function ReceiptModal({ booking, onClose }) {
  if (!booking) return null;

  const remaining =
    Number(booking.total_amount_npr || 0) -
    Number(booking.advance_amount_npr || 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
        <div className="flex items-start justify-between border-b border-slate-200 bg-slate-50 px-6 py-4">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-brand-600 uppercase">
              Booking Receipt
            </p>
            <h2 className="mt-0.5 text-lg font-bold text-slate-900">
              Booking #{booking.booking_code}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Close
          </button>
        </div>

        <div className="space-y-4 p-6 text-sm">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-base font-bold text-slate-900">
              {booking.venue_name}
            </p>
            <p className="mt-0.5 text-xs text-slate-600">
              {booking.event_type} | {booking.event_date_str} (
              {booking.shift === "evening"
                ? "Evening Shift 4:00 PM - 11:00 PM"
                : "Day Shift 8:00 AM - 3:00 PM"}
              ) | {booking.guest_count} guests
            </p>
            <p className="mt-1 text-xs font-semibold text-brand-700 uppercase">
              Status: {booking.status}
            </p>
          </div>

          <div className="space-y-2 border-b border-slate-200 pb-4">
            <div className="flex justify-between text-slate-700">
              <span>Base Hall Rental</span>
              <span className="font-semibold text-slate-900">
                {formatNpr(booking.base_amount_npr)}
              </span>
            </div>
            <div className="flex justify-between text-slate-700">
              <span>Catering ({booking.guest_count} guests)</span>
              <span className="font-semibold text-slate-900">
                {formatNpr(booking.catering_amount_npr)}
              </span>
            </div>
            <div className="flex justify-between text-slate-700">
              <span>Mandap &amp; Stage Decor</span>
              <span className="font-semibold text-slate-900">
                {formatNpr(booking.decor_amount_npr)}
              </span>
            </div>
            <div className="flex justify-between text-slate-700">
              <span>Government VAT (13%)</span>
              <span className="font-semibold text-slate-900">
                {formatNpr(booking.vat_amount_npr)}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
              <span>Total Gross Amount</span>
              <span>{formatNpr(booking.total_amount_npr)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3.5 text-xs">
            <div>
              <p className="font-semibold text-slate-500">
                20% Advance Deposit
              </p>
              <p className="mt-0.5 text-base font-bold text-emerald-700">
                {formatNpr(booking.advance_amount_npr)}
              </p>
            </div>
            <div>
              <p className="font-semibold text-slate-500">
                Remaining 80% Balance
              </p>
              <p className="mt-0.5 text-base font-bold text-slate-900">
                {formatNpr(remaining)}
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 print:hidden">
            <Button
              type="button"
              variant="outline"
              onClick={() => window.print()}
            >
              Print Receipt
            </Button>
            <Button type="button" onClick={onClose}>
              Done
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
