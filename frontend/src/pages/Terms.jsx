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
    <section className="bg-[#faf7f2] py-12 sm:py-16">
      <Container className="max-w-4xl">
        <div className="flex flex-col justify-between gap-4 rounded-3xl bg-espresso-900 px-6 py-10 text-white sm:flex-row sm:items-end sm:px-10">
          <div>
            <p className="text-xs font-bold tracking-widest text-amber-300 uppercase">
              Legal &amp; Wedding Booking Agreement
            </p>
            <h1 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">
              Terms and Conditions
            </h1>
            <p className="mt-2 text-sm text-stone-300">
              {terms
                ? `${terms.platform} · Version ${terms.version} · Effective ${terms.effectiveDate} · ${terms.jurisdiction}`
                : "Sajilobihe — Wedding Event & Venue Management System"}
            </p>
          </div>
          <Button
            type="button"
            variant="light"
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
          <Card className="mt-8 animate-pulse py-16 text-center text-sm text-stone-500">
            Loading Terms and Conditions...
          </Card>
        ) : terms ? (
          <div className="mt-8 space-y-6">
            {/* Key Policy Highlights */}
            {Array.isArray(terms.highlights) && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {terms.highlights.map((item) => (
                  <Card key={item.label} className="p-4">
                    <p className="text-[11px] font-bold tracking-wider text-stone-500 uppercase">
                      {item.label}
                    </p>
                    <p className="mt-1 font-serif text-xl font-bold text-brand-700">
                      {item.value}
                    </p>
                    <p className="mt-1 text-xs text-stone-600">{item.detail}</p>
                  </Card>
                ))}
              </div>
            )}

            {/* Quick Section Navigation */}
            <Card className="bg-white print:hidden">
              <h2 className="text-xs font-bold tracking-wider text-stone-500 uppercase">
                Quick Section Jump
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {terms.sections.map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs font-semibold text-stone-700 hover:border-brand-400 hover:text-brand-700"
                  >
                    {section.title}
                  </a>
                ))}
              </div>
            </Card>

            {/* Detailed Clauses */}
            {terms.sections.map((section) => (
              <Card key={section.id} id={section.id} className="scroll-mt-24">
                <h2 className="font-serif text-xl font-bold text-stone-900">
                  {section.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-stone-700 sm:text-base">
                  {section.body}
                </p>
              </Card>
            ))}

            {/* Cancellation & Refund Schedule Table */}
            {Array.isArray(terms.refundSchedule) && (
              <Card>
                <h2 className="font-serif text-xl font-bold text-stone-900">
                  Cancellation &amp; Escrow Refund Schedule
                </h2>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-stone-200 text-xs font-bold tracking-wider text-stone-500 uppercase">
                        <th className="py-2.5 pr-4">Cancellation Window</th>
                        <th className="py-2.5 pr-4">Refund Eligibility</th>
                        <th className="py-2.5">Policy Note</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {terms.refundSchedule.map((row) => (
                        <tr key={row.window}>
                          <td className="py-3 pr-4 font-medium text-stone-900">
                            {row.window}
                          </td>
                          <td className="py-3 pr-4 font-semibold text-brand-700">
                            {row.refund}
                          </td>
                          <td className="py-3 text-stone-600">{row.note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}

            <Card className="flex flex-col items-center justify-between gap-4 border-brand-200 bg-brand-50 sm:flex-row print:hidden">
              <div>
                <h3 className="font-serif text-lg font-bold text-stone-900">
                  Ready to continue with Sajilobihe?
                </h3>
                <p className="text-sm text-stone-600">
                  Support Desk: {terms.supportPhone} · Return to registration or
                  explore verified wedding halls.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button as={Link} to="/register">
                  Accept &amp; Register
                </Button>
                <Button as={Link} to="/" variant="outline">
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
