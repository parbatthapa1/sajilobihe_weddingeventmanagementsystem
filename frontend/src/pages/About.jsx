import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";

const ROLES = [
  {
    role: "Client",
    summary:
      "Couples and families planning weddings or ceremonies across Nepal.",
    permissions: [
      "Search & compare verified halls by city, capacity & style",
      "Check real-time Day & Evening Muhurat availability",
      "Lock slots with itemized 20% advance escrow quotes",
      "Cancel pending requests and download digital receipts",
    ],
  },
  {
    role: "Venue Owner",
    summary:
      "Banquet and palace hall operators managing inventories and reservations.",
    permissions: [
      "Create, update, and delete their own venue listings (CRUD)",
      "Approve or reject incoming client reservation requests",
      "Monitor seasonal revenue, confirmed dates & escrow advances",
      "Export CSV audit reports for venue reconciliation",
    ],
  },
  {
    role: "Administrator",
    summary:
      "System moderators overseeing platform security, RBAC & verified listings.",
    permissions: [
      "Full CRUD moderation across all platform wedding venues",
      "Manage registered users and assign Client / Owner / Admin roles",
      "Audit all reservations and enforce conflict-free scheduling",
      "Maintain Terms & Conditions compliance across accounts",
    ],
  },
];

export default function About() {
  return (
    <section className="bg-[#faf7f2] py-12 sm:py-16">
      <Container>
        <div className="rounded-3xl bg-espresso-900 px-6 py-12 text-white sm:px-10">
          <p className="text-xs font-bold tracking-widest text-amber-300 uppercase">
            About Sajilobihe
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold sm:text-5xl">
            Digitalizing Nepal&apos;s Wedding Venue Ecosystem
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-stone-300 sm:text-base">
            Sajilobihe replaces traditional paper booking ledgers, unrecorded
            advances, and fragmented phone calls with centralized venue
            discovery, double-booking prevention, transparent NPR tariff
            statements, and role-based management portals.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {ROLES.map((item) => (
            <Card key={item.role} className="flex flex-col justify-between">
              <div>
                <span className="inline-block rounded-full bg-brand-100 px-3 py-1 text-xs font-bold text-brand-700 uppercase">
                  RBAC Role: {item.role}
                </span>
                <p className="mt-3 text-sm text-stone-600">{item.summary}</p>
                <ul className="mt-4 space-y-2 text-sm text-stone-700">
                  {item.permissions.map((perm) => (
                    <li key={perm} className="flex items-start gap-2">
                      <span className="font-bold text-brand-700">•</span>
                      <span>{perm}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          ))}
        </div>

        <Card className="mt-10 flex flex-col items-center justify-between gap-4 border-brand-200 bg-brand-50 sm:flex-row">
          <div>
            <h2 className="font-serif text-xl font-bold text-stone-900">
              Explore Verified Venues or Open Your Portal
            </h2>
            <p className="text-sm text-stone-600">
              Kathmandu Valley Desk: +977 1 4410982 · Terms v1.2 active.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button as={Link} to="/venues">
              Explore Venues
            </Button>
            <Button as={Link} to="/register" variant="outline">
              Create Account
            </Button>
          </div>
        </Card>
      </Container>
    </section>
  );
}
