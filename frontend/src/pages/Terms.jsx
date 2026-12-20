import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { apiRequest } from "../utils/api";

export default function Terms() {
  const [terms, setTerms] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/api/terms")
      .then((data) => {
        if (active) setTerms(data);
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load terms");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="py-10 sm:py-12">
      <Container className="max-w-4xl">
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase">
              Legal &amp; Booking Agreement
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
              Terms and Conditions
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              {terms
                ? `${terms.platform} | Version ${terms.version} | Effective ${terms.effectiveDate} | ${terms.jurisdiction}`
                : "Sajilobihe — Wedding Event & Venue Management System"}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            className="shrink-0 print:hidden"
            onClick={() => window.print()}
          >
            Print / Save PDF
          </Button>
        </div>

        {error && (
          <div className="mt-6">
            <Alert type="error">{error}</Alert>
          </div>
        )}

        {loading ? (
          <Card className="mt-6 animate-pulse py-16 text-center text-sm text-slate-500">
            Loading Terms and Conditions...
          </Card>
        ) : terms ? (
          <div className="mt-6 space-y-5">
            {Array.isArray(terms.highlights) && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {terms.highlights.map((item) => (
                  <Card key={item.label} className="p-4">
                    <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                      {item.label}
                    </p>
                    <p className="mt-1 text-lg font-bold text-brand-600">
                      {item.value}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">{item.detail}</p>
                  </Card>
                ))}
              </div>
            )}

            <Card className="print:hidden">
              <h2 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Quick Section Links
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {terms.sections.map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    {section.title}
                  </a>
                ))}
              </div>
            </Card>

            {terms.sections.map((section) => (
              <Card key={section.id} id={section.id} className="scroll-mt-24">
                <h2 className="text-lg font-bold text-slate-900">
                  {section.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {section.body}
                </p>
              </Card>
            ))}

            {Array.isArray(terms.refundSchedule) && (
              <Card>
                <h2 className="text-lg font-bold text-slate-900">
                  Cancellation &amp; Escrow Refund Schedule
                </h2>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                        <th className="py-2.5 pr-4">Cancellation Window</th>
                        <th className="py-2.5 pr-4">Refund Eligibility</th>
                        <th className="py-2.5">Policy Note</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {terms.refundSchedule.map((row) => (
                        <tr key={row.window}>
                          <td className="py-3 pr-4 font-medium text-slate-900">
                            {row.window}
                          </td>
                          <td className="py-3 pr-4 font-semibold text-brand-700">
                            {row.refund}
                          </td>
                          <td className="py-3 text-slate-600">{row.note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}

            <Card className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center print:hidden">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Ready to continue?
                </h3>
                <p className="text-sm text-slate-600">
                  Support Desk: {terms.supportPhone}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button as={Link} to="/register">
                  Accept &amp; Register
                </Button>
                <Button as={Link} to="/venues" variant="outline">
                  Explore Venues
                </Button>
              </div>
            </Card>
          </div>
        ) : null}
      </Container>
    </section>
  );
}
