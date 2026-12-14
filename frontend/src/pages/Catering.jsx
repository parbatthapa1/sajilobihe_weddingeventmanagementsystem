import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { formatNpr } from "../utils/api";

const CATERING_PACKAGES = [
  {
    name: "Authentic Newari Samay Baji & Bhoj",
    tier: "Heritage Feast",
    pricePerPlate: 1350,
    items: [
      "Traditional Samay Baji Welcome Platter",
      "Chhoyela, Bara, Aloo Tama & Baji Spread",
      "Juju Dhau Clay-Pot Curd Dessert",
      "Live Herbal & Masala Chiya Counter",
    ],
  },
  {
    name: "Royal Himalayan & Mughlai Buffet",
    tier: "Signature Reception",
    pricePerPlate: 1550,
    items: [
      "12 Live Starter & Chaat Counters",
      "Saffron Pulao, Butter Naan & Paneer Makhani",
      "Slow-Cooked Mustang Lamb & Herb Grilled Fish",
      "Assorted Mithai, Gulab Jamun & Gelato Bar",
    ],
  },
  {
    name: "Pure Satvik & Marwari Vegetarian Bhoj",
    tier: "Auspicious Ceremony",
    pricePerPlate: 1250,
    items: [
      "No-Onion No-Garlic Ceremonial Kitchen",
      "Kaju Curry, Dal Tadka & Stuffed Kulcha",
      "Dry-Fruit Kheer & Fresh Seasonal Fruits",
      "Brass Thali Traditional Service Crew",
    ],
  },
];

const DECOR_THEMES = [
  {
    title: "Swarnim Marigold & Brass Mandap",
    price: 65000,
    description:
      "Hand-woven fresh marigold curtains, carved wooden pillars, sacred havan kund platform, and warm ambient uplighting.",
  },
  {
    title: "Crystal & White Orchid Reception Stage",
    price: 95000,
    description:
      "Suspended crystal chandelier backdrop, velvet couple seating, floral walkway aisle, and synchronized warm spotlights.",
  },
  {
    title: "Lakeside Fairy-Light Sangeet Pavilion",
    price: 75000,
    description:
      "Canopy string lights, cushioned mehndi lounge seating, acoustic stage framing, and custom monogram floral ring.",
  },
];

export default function Catering() {
  return (
    <section className="bg-[#faf7f2] py-12 sm:py-16">
      <Container>
        <div className="rounded-3xl bg-espresso-900 px-6 py-12 text-white sm:px-10">
          <p className="text-xs font-bold tracking-widest text-amber-300 uppercase">
            Sajilobihe Culinary &amp; Stage Partners
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold sm:text-5xl">
            Wedding Catering &amp; Mandap Decor
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone-300 sm:text-base">
            Transparent per-plate feast packages and custom Vivaha Mandap stage
            themes calibrated directly into your venue booking tariff statement.
          </p>
        </div>

        <div className="mt-12">
          <h2 className="font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
            Curated Wedding Feast Packages
          </h2>
          <p className="mt-1 text-sm text-stone-600">
            All prices are quoted transparently in NPR prior to 13% Government VAT.
          </p>

          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {CATERING_PACKAGES.map((pkg) => (
              <Card key={pkg.name} className="flex flex-col justify-between">
                <div>
                  <span className="inline-block rounded-full bg-brand-100 px-3 py-1 text-xs font-bold text-brand-700">
                    {pkg.tier}
                  </span>
                  <h3 className="mt-3 font-serif text-xl font-bold text-stone-900">
                    {pkg.name}
                  </h3>
                  <p className="mt-2 text-2xl font-extrabold text-stone-900">
                    {formatNpr(pkg.pricePerPlate)}
                    <span className="text-xs font-normal text-stone-500">
                      {" "}
                      / plate
                    </span>
                  </p>
                  <ul className="mt-4 space-y-2 text-sm text-stone-600">
                    {pkg.items.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="font-bold text-emerald-700">✓</span>
                        <span>{item}</span>
                      </li>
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

        <div className="mt-14">
          <h2 className="font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
            Mandap &amp; Stage Decor Themes
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {DECOR_THEMES.map((theme) => (
              <Card key={theme.title}>
                <p className="text-xs font-bold text-brand-700 uppercase">
                  Turnkey Stage Setup
                </p>
                <h3 className="mt-2 font-serif text-xl font-bold text-stone-900">
                  {theme.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  {theme.description}
                </p>
                <p className="mt-4 border-t border-stone-100 pt-3 text-lg font-extrabold text-stone-900">
                  {formatNpr(theme.price)}
                  <span className="text-xs font-normal text-stone-500">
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
