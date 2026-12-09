import Container from "../layout/Container";

const steps = [
  {
    step: "01",
    title: "Discover & Compare Venues",
    desc: "Filter physically verified banquet halls in Kathmandu, Lalitpur, Pokhara, and Bhaktapur by guest capacity and style.",
  },
  {
    step: "02",
    title: "Check Muhurat Slot & Tariff",
    desc: "Inspect real-time Day or Evening Vivaha slot availability and view an itemized NPR tariff statement including 13% VAT.",
  },
  {
    step: "03",
    title: "Lock Slot with 20% Advance",
    desc: "Submit your reservation request and track owner approval live from your Sajilobihe client or owner dashboard.",
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-16 border-t border-stone-200 bg-[#faf7f2] py-16 sm:py-20"
    >
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-widest text-brand-600 uppercase">
            Streamlined Workflow
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold text-stone-900 sm:text-4xl">
            How Sajilobihe Works
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs"
            >
              <span className="inline-block rounded-lg bg-espresso-900 px-3 py-1 text-xs font-bold text-amber-300">
                STEP {item.step}
              </span>
              <h3 className="mt-4 font-serif text-xl font-bold text-stone-900">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
