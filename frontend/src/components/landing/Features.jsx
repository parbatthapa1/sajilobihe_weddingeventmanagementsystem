import Container from "../layout/Container";
import FeatureCard from "./FeatureCard";

const features = [
  {
    title: "Centralized Venue Discovery",
    description:
      "Search, filter, and compare verified banquet halls across Nepal by valley district, capacity, catering style, and transparent NPR tariffs.",
  },
  {
    title: "Real-Time Muhurat Calendar",
    description:
      "Live Day and Evening Vivaha shift availability prevents double-booking conflicts during peak Mangsir and Baisakh wedding seasons.",
  },
  {
    title: "20% Escrow Slot Lock",
    description:
      "Instant breakdown of base rental, catering per plate, stage decor, and 13% VAT so clients can lock slots transparently.",
  },
  {
    title: "Role-Based Owner Portal",
    description:
      "Dedicated dashboards for Clients, Venue Owners, and Admins with secure JWT HTTP-only cookies and reservation approval workflows.",
  },
];

export default function Features() {
  return (
    <section id="features" className="scroll-mt-16 bg-white py-16 sm:py-20">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-widest text-brand-600 uppercase">
            Platform Capabilities
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold text-stone-900 sm:text-4xl">
            Everything your wedding venue needs
          </h2>
          <p className="mt-3 text-stone-600">
            Designed to replace paper ledgers and fragmented calls with real-time
            digital coordination for couples and venue operators.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => (
            <FeatureCard
              key={feature.title}
              number={index + 1}
              title={feature.title}
              description={feature.description}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
