import { Link } from "react-router-dom";
import Container from "../layout/Container";

const faqs = [
  {
    q: "Do we pay the full venue total when submitting a reservation?",
    a: "No. A 20% advance deposit locks your selected date and shift. The remaining 80% balance is payable 7 days prior to the event.",
  },
  {
    q: "How does Sajilobihe stop two families from booking the same shift?",
    a: "Every hall separates Day and Evening slots. When a booking confirms, the backend checks existing reservations for that venue, date, and shift and rejects conflicts automatically.",
  },
  {
    q: "Can we change our guest count after reserving?",
    a: "Guest count updates require at least 7 days advance notice before the event. You can manage active bookings from your Client Dashboard and read full policy details on the Terms page.",
  },
  {
    q: "How do venue owners manage halls on Sajilobihe?",
    a: "Verified Venue Owner accounts access a dedicated management console restricted by role-based access control to update their listings and review slot status.",
  },
];

export default function FaqSection() {
  return (
    <section
      id="faq"
      className="scroll-mt-16 border-b border-[#DDD4C5] bg-white py-16 lg:py-24"
    >
      <Container>
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <h2 className="font-['Newsreader',Georgia,serif] text-[28px] leading-9 font-semibold tracking-[-0.02em] text-[#18181B] sm:text-[40px] sm:leading-[48px]">
              Questions families ask before booking
            </h2>
            <p className="mt-4 text-[16px] leading-6 text-[#52525B]">
              Need the complete cancellation and liability clauses?{" "}
              <Link
                to="/terms"
                className="font-medium text-[#18181B] underline underline-offset-4 hover:text-[#52525B]"
              >
                Read Terms &amp; Conditions
              </Link>
              .
            </p>
          </div>

          <div className="divide-y divide-[#DDD4C5] rounded-[10px] border border-[#DDD4C5] bg-[#F4EFE6] lg:col-span-8">
            {faqs.map((item, idx) => (
              <details key={item.q} open={idx === 0} className="group p-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-['Newsreader',Georgia,serif] text-[20px] leading-7 font-semibold text-[#18181B]">
                  <span>{item.q}</span>
                  <span
                    aria-hidden="true"
                    className="shrink-0 font-['DM_Sans',sans-serif] text-[20px] leading-6 font-normal text-[#52525B] group-open:hidden"
                  >
                    +
                  </span>
                  <span
                    aria-hidden="true"
                    className="hidden shrink-0 font-['DM_Sans',sans-serif] text-[20px] leading-6 font-normal text-[#52525B] group-open:inline"
                  >
                    &minus;
                  </span>
                </summary>
                <p className="mt-3 text-[16px] leading-6 text-[#52525B]">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
