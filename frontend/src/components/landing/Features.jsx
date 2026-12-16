import Container from "../layout/Container";
import FeatureCard from "./FeatureCard";

const features = [
  {
    title: "Venue Discovery",
    description:
      "Search and filter wedding venues by city, capacity, venue style, and transparent NPR pricing.",
  },
  {
    title: "Real-Time Slot Calendar",
    description:
      "Separate Day and Evening shifts prevent overlapping bookings and double-booking conflicts.",
  },
  {
    title: "20% Advance Escrow",
    description:
      "Itemized Tariff & Tax Statement covering hall rental, per-plate catering, decor, and 13% VAT.",
  },
  {
    title: "Role-Based Access",
    description:
      "Separate portals for Clients, Venue Owners, and Admins using JWT HTTP-only cookies.",
  },
];

export default function Features() {
  return (
    <section
      id="features"
      className="scroll-mt-16 border-t border-slate-200 bg-white py-14"
    >
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase">
            Core Features
          </p>
          <h2 className="mt-1.5 text-2xl font-bold text-slate-900 sm:text-3xl">
            System Capabilities
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Built to replace paper booking logs with centralized scheduling and
            clear booking status tracking.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
