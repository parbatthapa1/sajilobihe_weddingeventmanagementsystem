import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { apiRequest, formatNpr } from "../utils/api";

const CATEGORIES = ["All", "Engagement", "Wedding", "Destination"];

export default function Packages() {
  const [packages, setPackages] = useState([]);
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (category !== "All") params.set("category", category);

    apiRequest(`/api/extras/packages?${params.toString()}`)
      .then((data) => {
        if (active) {
          setPackages(data.packages || []);
          setError("");
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load packages");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category]);

  return (
    <section className="py-12 sm:py-16">
      <Container>
        <div className="rounded-[10px] border border-[#DDD4C5] bg-white p-6 sm:p-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="font-['Newsreader',Georgia,serif] text-[28px] leading-9 font-semibold tracking-[-0.02em] text-[#18181B] sm:text-[40px] sm:leading-[48px]">
                Ready-Made Wedding &amp; Engagement Packages
              </h1>
              <p className="mt-3 text-[16px] leading-6 text-[#52525B]">
                Pre-bundled packages combining venue hall fees, Nepali catering,
                mandap setup, and photo coverage with predictable NPR totals.
              </p>
            </div>
            <Button as={Link} to="/plan">
              Build Custom Plan
            </Button>
          </div>

          <div className="mt-6 flex flex-wrap gap-2 border-t border-[#DDD4C5] pt-6">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(cat)}
                  className={`cursor-pointer rounded-[6px] border px-4 py-2 text-[14px] leading-5 transition-colors duration-[180ms] ease-out ${
                    active
                      ? "border-[#B8110A] bg-[#B8110A] font-medium text-white"
                      : "border-[#DDD4C5] bg-[#F4EFE6] text-[#18181B] hover:border-[#18181B]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="mt-6">
            <Alert type="error">{error}</Alert>
          </div>
        )}

        {loading ? (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-96 rounded-[10px] border border-[#DDD4C5] bg-white p-6"
              />
            ))}
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => (
              <article
                key={pkg.id}
                className="flex flex-col overflow-hidden rounded-[10px] border border-[#DDD4C5] bg-white"
              >
                <div className="aspect-[16/10] overflow-hidden border-b border-[#DDD4C5] bg-[#EAE2D4]">
                  <img
                    src={pkg.image_url}
                    alt={pkg.title}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-[14px] text-[#52525B]">
                    {pkg.category} · {pkg.city}
                  </p>
                  <h2 className="mt-1 font-['Newsreader',Georgia,serif] text-[20px] leading-7 font-semibold text-[#18181B]">
                    {pkg.title}
                  </h2>
                  <p className="mt-1 tabular-nums text-[14px] font-medium text-[#18181B]">
                    Scale: {pkg.guest_range}
                  </p>
                  <p className="mt-2 text-[14px] leading-5 text-[#52525B]">
                    {pkg.summary}
                  </p>
                  <p className="mt-3 border-t border-[#DDD4C5] pt-3 text-[14px] leading-5 text-[#18181B]">
                    <span className="text-[#52525B]">Includes: </span>
                    {pkg.inclusions}
                  </p>

                  <div className="mt-auto pt-4">
                    <div className="flex flex-wrap items-end justify-between gap-3 border-t border-[#DDD4C5] pt-4">
                      <div>
                        <p className="text-[14px] text-[#52525B]">
                          Starting package
                        </p>
                        <p className="tabular-nums text-[20px] leading-7 font-semibold text-[#18181B]">
                          {formatNpr(pkg.price_npr)}
                        </p>
                      </div>
                      <Button
                        as={Link}
                        to="/plan"
                        state={{ packagePreset: pkg }}
                        className="min-h-11 px-4 text-[14px]"
                      >
                        Customize Plan
                      </Button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
