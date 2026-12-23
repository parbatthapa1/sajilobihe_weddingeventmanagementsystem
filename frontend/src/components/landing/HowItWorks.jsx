import Container from "../layout/Container";

const steps = [
  {
    number: "Step 01",
    title: "Pick your hall and shift",
    desc: "Filter by city, minimum guest count, and hall style. Select either Day shift (8:00 AM to 3:00 PM) or Evening shift (4:00 PM to 11:00 PM).",
  },
  {
    number: "Step 02",
    title: "Review exact NPR math",
    desc: "Enter your expected guest count and optional Mandap & Stage Decor (NPR 65,000). The calculator adds 13% Government VAT and shows the 20% advance deposit before submission.",
  },
  {
    number: "Step 03",
    title: "Lock a non-conflicting date",
    desc: "Our server blocks overlapping reservations on the same venue, date, and shift. The remaining 80% balance is due 7 days before your event.",
  },
];

const sampleRows = [
  { label: "Base hall charge", amount: "NPR 185,000" },
  { label: "Catering (500 x NPR 1,450)", amount: "NPR 725,000" },
  { label: "Subtotal before VAT", amount: "NPR 910,000" },
  { label: "13% Government VAT", amount: "NPR 118,300" },
];

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-16 border-b border-[#DDD4C5] bg-white py-16 lg:py-24"
    >
      <Container>
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
          <div className="lg:col-span-7">
            <h2 className="font-['Newsreader',Georgia,serif] text-[28px] leading-9 font-semibold tracking-[-0.02em] text-[#18181B] sm:text-[40px] sm:leading-[48px]">
              From shortlist to reserved slot in three steps
            </h2>

            <ol className="mt-8 divide-y divide-[#DDD4C5] border-y border-[#DDD4C5]">
              {steps.map((item) => (
                <li
                  key={item.number}
                  className="grid gap-3 py-6 sm:grid-cols-12 sm:gap-6"
                >
                  <div className="sm:col-span-3">
                    <span className="tabular-nums text-[14px] leading-5 font-medium text-[#52525B]">
                      {item.number}
                    </span>
                  </div>
                  <div className="sm:col-span-9">
                    <h3 className="font-['Newsreader',Georgia,serif] text-[20px] leading-7 font-semibold text-[#18181B]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[16px] leading-6 text-[#52525B]">
                      {item.desc}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <aside
            aria-label="Sample booking calculation"
            className="rounded-[10px] border border-[#DDD4C5] bg-[#F4EFE6] p-6 lg:col-span-5"
          >
            <h3 className="font-['Newsreader',Georgia,serif] text-[20px] leading-7 font-semibold text-[#18181B]">
              Sample NPR breakdown
            </h3>
            <p className="mt-1 text-[14px] leading-5 text-[#52525B]">
              Swarnim Mandap Mahal · 500 guests · Day shift
            </p>

            <dl className="mt-6 divide-y divide-[#DDD4C5] border-t border-[#DDD4C5] text-[14px] leading-5">
              {sampleRows.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-4 py-3"
                >
                  <dt className="text-[#52525B]">{row.label}</dt>
                  <dd className="tabular-nums font-medium text-[#18181B]">
                    {row.amount}
                  </dd>
                </div>
              ))}
              <div className="flex items-center justify-between gap-4 py-4">
                <dt className="text-[16px] font-medium text-[#18181B]">
                  Estimated total
                </dt>
                <dd className="tabular-nums text-[20px] leading-7 font-semibold text-[#18181B]">
                  NPR 1,028,300
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 pt-4">
                <dt className="text-[14px] font-medium text-[#18181B]">
                  20% advance deposit to lock slot
                </dt>
                <dd className="tabular-nums text-[16px] font-semibold text-[#18181B]">
                  NPR 205,660
                </dd>
              </div>
            </dl>

            <p className="mt-4 border-t border-[#DDD4C5] pt-4 text-[14px] leading-5 text-[#52525B]">
              Excludes optional NPR 65,000 Mandap &amp; Stage Decor. Remaining
              80% balance is due 7 days before your event date.
            </p>
          </aside>
        </div>
      </Container>
    </section>
  );
}
