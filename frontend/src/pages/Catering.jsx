import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { formatNpr } from "../utils/api";

const CATERING_PACKAGES = [
  {
    name: "Newari Samay Baji & Bhoj",
    tier: "Heritage Menu",
    pricePerPlate: 1350,
    items: [
      "Traditional Samay Baji Welcome Platter",
      "Chhoyela, Bara, Aloo Tama & Baji Spread",
      "Juju Dhau Curd Dessert",
      "Herbal & Masala Tea Counter",
    ],
  },
  {
    name: "Himalayan & Mughlai Buffet",
    tier: "Reception Menu",
    pricePerPlate: 1550,
    items: [
      "12 Live Starter & Chaat Counters",
      "Pulao, Butter Naan & Paneer Makhani",
      "Mutton Curry & Grilled Fish",
      "Assorted Mithai & Gulab Jamun",
    ],
  },
  {
    name: "Pure Vegetarian Ceremonial Bhoj",
    tier: "Ceremony Menu",
    pricePerPlate: 1250,
    items: [
      "Pure Vegetarian Ceremonial Kitchen",
      "Kaju Curry, Dal Tadka & Stuffed Kulcha",
      "Dry-Fruit Kheer & Fresh Seasonal Fruits",
      "Traditional Service Crew",
    ],
  },
];

const DECOR_THEMES = [
  {
    title: "Marigold & Brass Mandap",
    price: 65000,
    description:
      "Fresh marigold garlands, carved wooden pillars, havan kund platform, and warm lighting.",
  },
  {
    title: "White Orchid Reception Stage",
    price: 95000,
    description:
      "Chandelier backdrop, couple seating, floral walkway aisle, and stage spotlights.",
  },
  {
    title: "Lakeside Sangeet Pavilion",
    price: 75000,
    description:
      "Outdoor canopy string lights, cushioned mehndi lounge seating, and acoustic stage framing.",
  },
];

export default function Catering() {
  return (
    <section className="py-10 sm:py-12">
      <Container>
        <div className="grid items-center gap-6 rounded-xl border border-slate-200 bg-white p-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase">
              Catering &amp; Stage Options
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
              Wedding Catering &amp; Mandap Decor
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
              Transparent per-plate catering packages and optional stage decor
              rates included in booking quotes.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:col-span-5">
            <img
              src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80"
              alt="Wedding banquet catering hall setup"
              className="h-32 w-full rounded-lg border border-slate-200 object-cover"
            />
            <img
              src="https://images.unsplash.com/photo-1505236858219-8359eb29e329?auto=format&fit=crop&w=1200&q=80"
              alt="Outdoor evening mandap and wedding seating"
              className="h-32 w-full rounded-lg border border-slate-200 object-cover"
            />
          </div>
        </div>

        <div className="mt-8">
          <h2 className="text-xl font-bold text-slate-900">
            Catering Menu Packages
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            All rates are quoted in NPR before 13% Government VAT.
          </p>

          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {CATERING_PACKAGES.map((pkg) => (
              <Card key={pkg.name} className="flex flex-col justify-between">
                <div>
                  <span className="inline-block rounded bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                    {pkg.tier}
                  </span>
                  <h3 className="mt-3 text-lg font-bold text-slate-900">
                    {pkg.name}
                  </h3>
                  <p className="mt-1.5 text-xl font-bold text-slate-900">
                    {formatNpr(pkg.pricePerPlate)}
                    <span className="text-xs font-normal text-slate-500">
                      {" "}
                      / plate
                    </span>
                  </p>
                  <ul className="mt-4 list-disc space-y-1.5 pl-4 text-sm text-slate-600">
                    {pkg.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                <Button as={Link} to="/venues" className="mt-6 w-full">
                  Select with a Venue
                </Button>
              </Card>
            ))}
          </div>
        </div>

        <div className="mt-10">
          <h2 className="text-xl font-bold text-slate-900">
            Mandap &amp; Stage Decor Packages
          </h2>
          <div className="mt-4 grid gap-5 md:grid-cols-3">
            {DECOR_THEMES.map((theme) => (
              <Card key={theme.title}>
                <p className="text-xs font-semibold text-brand-600 uppercase">
                  Stage Setup
                </p>
                <h3 className="mt-2 text-lg font-bold text-slate-900">
                  {theme.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  {theme.description}
                </p>
                <p className="mt-4 border-t border-slate-100 pt-3 text-base font-bold text-slate-900">
                  {formatNpr(theme.price)}
                  <span className="text-xs font-normal text-slate-500">
                    {" "}
                    flat package
                  </span>
                </p>
              </Card>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
