import Container from "../layout/Container";

const steps = [
  {
    step: "Step 1",
    title: "Browse & Filter Venues",
    desc: "Compare halls across Kathmandu, Lalitpur, Pokhara, and Bhaktapur by capacity and base rate.",
  },
  {
    step: "Step 2",
    title: "Inspect Calendar & Tariff",
    desc: "Check available Day or Evening shifts and review your itemized NPR quote including 13% VAT.",
  },
  {
    step: "Step 3",
    title: "Submit & Track Booking",
    desc: "Lock your slot with a 20% advance estimate and monitor Venue Owner approval from your dashboard.",
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-16 border-t border-slate-200 bg-slate-50 py-14"
    >
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase">
            Workflow
          </p>
          <h2 className="mt-1.5 text-2xl font-bold text-slate-900 sm:text-3xl">
            How It Works
          </h2>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {steps.map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <span className="inline-block rounded bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                {item.step}
              </span>
              <h3 className="mt-3 text-base font-bold text-slate-900">
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
