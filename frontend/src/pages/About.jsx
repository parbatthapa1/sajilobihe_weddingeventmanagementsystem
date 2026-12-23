import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";

const ROLES = [
  {
    role: "Client",
    summary:
      "Couples and families searching for and reserving event venues across Nepal.",
    permissions: [
      "Browse and filter venues by city, capacity, and style",
      "Check real-time Day and Evening shift availability",
      "Submit booking requests with itemized 20% advance quotes",
      "Cancel pending requests and print booking receipts",
    ],
  },
  {
    role: "Venue Owner",
    summary:
      "Banquet and palace hall managers handling inventories and bookings.",
    permissions: [
      "Create, edit, and delete their own venue listings (CRUD)",
      "Approve or reject incoming reservation requests",
      "View confirmed revenue and advance escrow totals",
      "Export CSV audit reports",
    ],
  },
  {
    role: "Administrator",
    summary:
      "System administrators managing platform users, roles, and all venues.",
    permissions: [
      "Full CRUD permissions across all listed venues",
      "Manage registered users and assign Client / Owner / Admin roles",
      "Oversee all platform bookings and schedules",
      "Enforce Terms and Conditions compliance",
    ],
  },
];

export default function About() {
  return (
    <section className="py-10 sm:py-12">
      <Container>
        <div className="grid items-center gap-6 rounded-xl border border-slate-200 bg-white p-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase">
              About Project
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
              About Sajilobihe &amp; Role-Based Access Control
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
              Sajilobihe is a centralized event venue booking platform designed
              to replace paper booking ledgers with real-time slot tracking,
              clear NPR pricing statements, and Role-Based Access Control (RBAC).
            </p>
          </div>
          <div className="lg:col-span-5">
            <img
              src="https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1200&q=80"
              alt="Courtyard wedding stage and heritage venue hall"
              className="h-56 w-full rounded-lg border border-slate-200 object-cover"
            />
          </div>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {ROLES.map((item) => (
            <Card key={item.role} className="flex flex-col justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {item.role}
                </h2>
                <p className="mt-2 text-sm text-slate-600">{item.summary}</p>
                <ul className="mt-4 list-disc space-y-1.5 pl-4 text-sm text-slate-700">
                  {item.permissions.map((perm) => (
                    <li key={perm}>{perm}</li>
                  ))}
                </ul>
              </div>
            </Card>
          ))}
        </div>

        <Card className="mt-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Explore Venues or Open Your Portal
            </h2>
            <p className="text-sm text-slate-600">
              Support Desk: +977 1 4410982 | Terms v1.2 active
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
