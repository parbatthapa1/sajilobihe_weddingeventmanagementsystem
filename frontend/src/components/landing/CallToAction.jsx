import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";

export default function CallToAction() {
  return (
    <section className="border-t border-slate-200 bg-white py-12">
      <Container>
        <div className="flex flex-col items-start justify-between gap-6 rounded-xl border border-slate-200 bg-slate-50 p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Ready to reserve a venue or manage your hall?
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Register as a Client or Venue Owner and manage bookings from your
              dashboard.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button as={Link} to="/register">
              Create Account
            </Button>
            <Button as={Link} to="/terms" variant="outline">
              Terms &amp; Conditions
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
