import Container from "../layout/Container";

const rules = [
  { term: "Day Shift Window", value: "8:00 AM – 3:00 PM" },
  { term: "Evening Shift Window", value: "4:00 PM – 11:00 PM" },
  { term: "Optional Mandap & Stage Decor", value: "NPR 65,000 flat add-on" },
  { term: "Government Tax", value: "13% VAT calculated automatically" },
  { term: "Confirmation Deposit", value: "20% of itemized total at booking" },
  { term: "Remaining Balance", value: "80% payable 7 days prior to event" },
  {
    term: "Cities Currently Listed",
    value: "Kathmandu, Lalitpur, Pokhara, Bhaktapur",
  },
];

export default function BookingRules() {
  return (
    <section
      id="booking-rules"
      className="scroll-mt-16 border-b border-[#DDD4C5] bg-[#F4EFE6] py-16 lg:py-24"
    >
      <Container>
        <div className="max-w-2xl">
          <h2 className="font-['Newsreader',Georgia,serif] text-[28px] leading-9 font-semibold tracking-[-0.02em] text-[#18181B] sm:text-[40px] sm:leading-[48px]">
            Standard booking terms for every hall
          </h2>
          <p className="mt-3 text-[16px] leading-6 text-[#52525B]">
            Every reservation made through Sajilobihe follows the same pricing
            and slot policy.
          </p>
        </div>

        <div className="mt-8 overflow-hidden rounded-[10px] border border-[#DDD4C5] bg-white">
          <table className="w-full border-collapse text-left">
            <tbody className="divide-y divide-[#DDD4C5]">
              {rules.map((row) => (
                <tr
                  key={row.term}
                  className="flex flex-col sm:table-row"
                >
                  <th
                    scope="row"
                    className="px-6 py-4 text-[16px] leading-6 font-medium text-[#18181B] sm:w-5/12"
                  >
                    {row.term}
                  </th>
                  <td className="px-6 pb-4 pt-0 tabular-nums text-[16px] leading-6 text-[#52525B] sm:py-4">
                    {row.value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Container>
    </section>
  );
}
