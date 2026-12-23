import Container from "../layout/Container";

const painPoints = [
  {
    number: "01",
    detail:
      "Hall rent, catering per plate, mandap stage decor, and 13% VAT rarely appear together in one itemized quote before an in-person meeting.",
  },
  {
    number: "02",
    detail:
      "You ask about a lagan date only to find out days later that the evening shift was already reserved by another family.",
  },
  {
    number: "03",
    detail:
      "Comparing a courtyard hall in Bhaktapur against a lakeside lawn in Pokhara usually means sorting through scattered paper notes.",
  },
];

export default function Features() {
  return (
    <section
      id="problem"
      className="scroll-mt-16 border-b border-[#DDD4C5] bg-white py-16 lg:py-24"
    >
      <Container>
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <h2 className="font-['Newsreader',Georgia,serif] text-[28px] leading-9 font-semibold tracking-[-0.02em] text-[#18181B] sm:text-[40px] sm:leading-[48px]">
              Why booking a wedding hall takes too many phone calls
            </h2>
            <p className="mt-4 text-[16px] leading-6 text-[#52525B]">
              You want a confirmed wedding date, not three follow-up calls just
              to learn a hall&apos;s base rent and open dates.
            </p>
          </div>

          <div className="lg:col-span-7">
            <ol className="divide-y divide-[#DDD4C5] rounded-[10px] border border-[#DDD4C5] bg-[#F4EFE6]">
              {painPoints.map((item) => (
                <li
                  key={item.number}
                  className="flex items-start gap-4 p-6 sm:gap-6"
                >
                  <span className="tabular-nums text-[16px] leading-6 font-medium text-[#18181B]">
                    {item.number}
                  </span>
                  <p className="text-[16px] leading-6 text-[#18181B]">
                    {item.detail}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Container>
    </section>
  );
}
