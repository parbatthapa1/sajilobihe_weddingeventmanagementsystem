import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Card from "../ui/Card";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import { apiRequest, formatNpr } from "../../utils/api";

const EMPTY_DRESS = {
  name: "",
  category: "Bride",
  size: "Free Size",
  rentalDays: 3,
  priceNpr: 12000,
  depositNpr: 3500,
  fabricNote: "",
  imageUrl:
    "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80",
};

const EMPTY_SERVICE = {
  category: "Music & Entertainment",
  name: "",
  city: "Kathmandu",
  priceNpr: 25000,
  unitLabel: "per event",
  summary: "",
  imageUrl:
    "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=900&q=80",
};

const TOMORROW_DATE = new Date(Date.now() + 86400000)
  .toISOString()
  .split("T")[0];

export default function WeddingPlansPanel({ user }) {
  const isOwnerOrAdmin = user?.role === "owner" || user?.role === "admin";
  const [plans, setPlans] = useState([]);
  const [dresses, setDresses] = useState([]);
  const [services, setServices] = useState([]);
  const [dressBookings, setDressBookings] = useState([]);
  const [serviceBookings, setServiceBookings] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Owner/Admin dress edit/add modal state
  const [dressModal, setDressModal] = useState({ open: false, id: null });
  const [dressForm, setDressForm] = useState(EMPTY_DRESS);

  // Owner/Admin service edit/add modal state
  const [serviceModal, setServiceModal] = useState({ open: false, id: null });
  const [serviceForm, setServiceForm] = useState(EMPTY_SERVICE);

  // Client inline reserve modal state
  const [clientReserve, setClientReserve] = useState(null);
  const [reserveDate, setReserveDate] = useState(TOMORROW_DATE);
  const [reserveExtra, setReserveExtra] = useState("");
  const [reserveNotes, setReserveNotes] = useState("");

  async function reloadData() {
    try {
      const [pData, dCatalog, sCatalog, dData, sData, aData] =
        await Promise.all([
          apiRequest("/api/extras/plans"),
          apiRequest("/api/extras/dresses"),
          apiRequest("/api/extras/services"),
          apiRequest("/api/extras/dresses/bookings"),
          apiRequest("/api/extras/services/bookings"),
          isOwnerOrAdmin
            ? apiRequest("/api/extras/join/applications")
            : Promise.resolve({ applications: [] }),
        ]);
      setPlans(pData.plans || []);
      setDresses(dCatalog.dresses || []);
      setServices(sCatalog.services || []);
      setDressBookings(dData.bookings || []);
      setServiceBookings(sData.bookings || []);
      setApplications(aData.applications || []);
      setError("");
    } catch (err) {
      setError(err.message || "Could not refresh data");
    }
  }

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest("/api/extras/plans"),
      apiRequest("/api/extras/dresses"),
      apiRequest("/api/extras/services"),
      apiRequest("/api/extras/dresses/bookings"),
      apiRequest("/api/extras/services/bookings"),
      isOwnerOrAdmin
        ? apiRequest("/api/extras/join/applications")
        : Promise.resolve({ applications: [] }),
    ])
      .then(([pData, dCatalog, sCatalog, dData, sData, aData]) => {
        if (!active) return;
        setPlans(pData.plans || []);
        setDresses(dCatalog.dresses || []);
        setServices(sCatalog.services || []);
        setDressBookings(dData.bookings || []);
        setServiceBookings(sData.bookings || []);
        setApplications(aData.applications || []);
        setError("");
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load dresses and services");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isOwnerOrAdmin]);

  async function handleSaveDress(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      if (dressModal.id) {
        await apiRequest(`/api/extras/dresses/${dressModal.id}`, {
          method: "PUT",
          body: JSON.stringify(dressForm),
        });
        setMessage("Dress features updated.");
      } else {
        await apiRequest("/api/extras/dresses", {
          method: "POST",
          body: JSON.stringify(dressForm),
        });
        setMessage("Dress added to catalog.");
      }
      setDressModal({ open: false, id: null });
      await reloadData();
    } catch (err) {
      setError(err.message || "Could not save dress");
    }
  }

  async function handleDeleteDress(dress) {
    if (!window.confirm(`Delete dress "${dress.name}"?`)) return;
    setError("");
    setMessage("");
    try {
      await apiRequest(`/api/extras/dresses/${dress.id}`, { method: "DELETE" });
      setMessage(`Deleted "${dress.name}".`);
      await reloadData();
    } catch (err) {
      setError(err.message || "Could not delete dress");
    }
  }

  async function handleSaveService(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      if (serviceModal.id) {
        await apiRequest(`/api/extras/services/${serviceModal.id}`, {
          method: "PUT",
          body: JSON.stringify(serviceForm),
        });
        setMessage("Service features updated.");
      } else {
        await apiRequest("/api/extras/services", {
          method: "POST",
          body: JSON.stringify(serviceForm),
        });
        setMessage("Service added to catalog.");
      }
      setServiceModal({ open: false, id: null });
      await reloadData();
    } catch (err) {
      setError(err.message || "Could not save service");
    }
  }

  async function handleDeleteService(svc) {
    if (!window.confirm(`Delete service "${svc.name}"?`)) return;
    setError("");
    setMessage("");
    try {
      await apiRequest(`/api/extras/services/${svc.id}`, { method: "DELETE" });
      setMessage(`Deleted "${svc.name}".`);
      await reloadData();
    } catch (err) {
      setError(err.message || "Could not delete service");
    }
  }

  async function handleClientReserve(e) {
    e.preventDefault();
    if (!clientReserve) return;
    setError("");
    setMessage("");
    try {
      if (clientReserve.kind === "dress") {
        const res = await apiRequest(
          `/api/extras/dresses/${clientReserve.item.id}/book`,
          {
            method: "POST",
            body: JSON.stringify({
              eventDate: reserveDate,
              selectedSize: reserveExtra || clientReserve.item.size,
              notes: reserveNotes,
            }),
          },
        );
        setMessage(res.message || "Dress rental requested.");
      } else {
        const res = await apiRequest(
          `/api/extras/services/${clientReserve.item.id}/book`,
          {
            method: "POST",
            body: JSON.stringify({
              eventDate: reserveDate,
              venueName: reserveExtra,
              notes: reserveNotes,
            }),
          },
        );
        setMessage(res.message || "Service inquiry submitted.");
      }
      setClientReserve(null);
      await reloadData();
    } catch (err) {
      setError(err.message || "Could not submit request");
    }
  }

  async function handleDressBookingDecision(id, status) {
    setError("");
    setMessage("");
    try {
      await apiRequest(`/api/extras/dresses/bookings/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setMessage(`Dress rental #${id} marked ${status}.`);
      await reloadData();
    } catch (err) {
      setError(err.message || "Could not update dress booking");
    }
  }

  async function handleServiceBookingDecision(id, status) {
    setError("");
    setMessage("");
    try {
      await apiRequest(`/api/extras/services/bookings/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setMessage(`Service request #${id} marked ${status}.`);
      await reloadData();
    } catch (err) {
      setError(err.message || "Could not update service booking");
    }
  }

  async function handleDeletePlan(id) {
    if (!window.confirm("Delete this saved wedding plan?")) return;
    setError("");
    setMessage("");
    try {
      await apiRequest(`/api/extras/plans/${id}`, { method: "DELETE" });
      setMessage("Wedding plan removed.");
      await reloadData();
    } catch (err) {
      setError(err.message || "Could not remove plan");
    }
  }

  async function handleUpdateApplication(id, status) {
    setError("");
    setMessage("");
    try {
      await apiRequest(`/api/extras/join/applications/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setMessage(`Partner application #${id} marked ${status}.`);
      await reloadData();
    } catch (err) {
      setError(err.message || "Could not update partner application");
    }
  }

  return (
    <div className="mt-5 space-y-5">
      {error && <Alert type="error">{error}</Alert>}
      {message && <Alert type="success">{message}</Alert>}

      {/* Wedding Dress Catalog shown directly inside Dashboard */}
      <Card className="overflow-hidden p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Wedding &amp; Cultural Dresses ({dresses.length})
            </h2>
            <p className="text-xs text-slate-500">
              {isOwnerOrAdmin
                ? "Manage bridal lehengas, Daura Suruwal, Haku Patasi, and party outfit features."
                : "Browse and reserve wedding outfits directly from your dashboard."}
            </p>
          </div>
          {isOwnerOrAdmin && (
            <Button
              type="button"
              className="min-h-9 px-3 text-xs"
              onClick={() => {
                setDressModal({ open: true, id: null });
                setDressForm(EMPTY_DRESS);
              }}
            >
              + Add Dress
            </Button>
          )}
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-slate-500">Loading dresses...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-500 uppercase">
                  <th className="px-4 py-3">Outfit</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Size &amp; Days</th>
                  <th className="px-4 py-3">Rate / Deposit</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dresses.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={d.image_url}
                          alt={d.name}
                          className="h-10 w-12 shrink-0 rounded object-cover"
                        />
                        <div>
                          <p className="font-semibold text-slate-900">{d.name}</p>
                          <p className="max-w-xs truncate text-slate-500">
                            {d.fabric_note}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{d.category}</td>
                    <td className="px-4 py-3 tabular-nums text-slate-700">
                      {d.size} · {d.rental_days} days
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      <p className="font-semibold text-slate-900">
                        {formatNpr(d.price_npr)}
                      </p>
                      <p className="text-slate-500">Dep: {formatNpr(d.deposit_npr)}</p>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1.5">
                        {isOwnerOrAdmin ? (
                          <>
                            <Button
                              type="button"
                              variant="outline"
                              className="min-h-8 px-2.5 text-xs"
                              onClick={() => {
                                setDressModal({ open: true, id: d.id });
                                setDressForm({
                                  name: d.name,
                                  category: d.category,
                                  size: d.size,
                                  rentalDays: d.rental_days,
                                  priceNpr: d.price_npr,
                                  depositNpr: d.deposit_npr,
                                  fabricNote: d.fabric_note,
                                  imageUrl: d.image_url || "",
                                });
                              }}
                            >
                              Edit Features
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              className="min-h-8 border-red-200 px-2.5 text-xs text-red-700 hover:bg-red-50"
                              onClick={() => handleDeleteDress(d)}
                            >
                              Delete
                            </Button>
                          </>
                        ) : (
                          <Button
                            type="button"
                            className="min-h-8 px-3 text-xs"
                            onClick={() => {
                              setClientReserve({ kind: "dress", item: d });
                              setReserveExtra(d.size);
                              setReserveNotes("");
                            }}
                          >
                            Reserve Dress
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Wedding Services Catalog shown directly inside Dashboard */}
      <Card className="overflow-hidden p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Wedding Services: Music, Pandit, Doli, Decor &amp; Cards ({services.length})
            </h2>
            <p className="text-xs text-slate-500">
              {isOwnerOrAdmin
                ? "Edit rates, deliverables, and cities for listed wedding services."
                : "Request Panche Baja, DJ, Vedic Pandit, Palki Doli, Decor, or Invitations directly."}
            </p>
          </div>
          {isOwnerOrAdmin && (
            <Button
              type="button"
              className="min-h-9 px-3 text-xs"
              onClick={() => {
                setServiceModal({ open: true, id: null });
                setServiceForm(EMPTY_SERVICE);
              }}
            >
              + Add Service
            </Button>
          )}
        </div>

        {!loading && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-500 uppercase">
                  <th className="px-4 py-3">Service Name</th>
                  <th className="px-4 py-3">Category &amp; City</th>
                  <th className="px-4 py-3">Package Rate</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {services.map((svc) => (
                  <tr key={svc.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{svc.name}</p>
                      <p className="max-w-md truncate text-slate-500">
                        {svc.summary}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {svc.category} · {svc.city}
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      <span className="font-semibold text-slate-900">
                        {formatNpr(svc.price_npr)}
                      </span>{" "}
                      <span className="text-slate-500">({svc.unit_label})</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1.5">
                        {isOwnerOrAdmin ? (
                          <>
                            <Button
                              type="button"
                              variant="outline"
                              className="min-h-8 px-2.5 text-xs"
                              onClick={() => {
                                setServiceModal({ open: true, id: svc.id });
                                setServiceForm({
                                  category: svc.category,
                                  name: svc.name,
                                  city: svc.city,
                                  priceNpr: svc.price_npr,
                                  unitLabel: svc.unit_label,
                                  summary: svc.summary,
                                  imageUrl: svc.image_url || "",
                                });
                              }}
                            >
                              Edit Features
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              className="min-h-8 border-red-200 px-2.5 text-xs text-red-700 hover:bg-red-50"
                              onClick={() => handleDeleteService(svc)}
                            >
                              Delete
                            </Button>
                          </>
                        ) : (
                          <Button
                            type="button"
                            className="min-h-8 px-3 text-xs"
                            onClick={() => {
                              setClientReserve({ kind: "service", item: svc });
                              setReserveExtra("");
                              setReserveNotes("");
                            }}
                          >
                            Book Service
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Reservations for Dresses & Extra Services */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="overflow-hidden p-0">
          <div className="border-b border-slate-200 px-5 py-4">
            <h3 className="text-sm font-bold text-slate-900">
              Dress Rental Reservations ({dressBookings.length})
            </h3>
          </div>
          {dressBookings.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">
              No outfit rentals reserved yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {dressBookings.map((d) => (
                <div
                  key={d.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{d.dress_name}</p>
                    <p className="text-slate-500">
                      {d.event_date_str} · Size {d.selected_size} ·{" "}
                      <span className="capitalize">{d.status}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="tabular-nums font-semibold text-slate-900">
                      {formatNpr(d.price_npr)}
                    </span>
                    {isOwnerOrAdmin && d.status === "pending" && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            handleDressBookingDecision(d.id, "confirmed")
                          }
                          className="cursor-pointer rounded border border-emerald-200 bg-emerald-50 px-2 py-1 text-emerald-700"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleDressBookingDecision(d.id, "cancelled")
                          }
                          className="cursor-pointer rounded border border-red-200 bg-red-50 px-2 py-1 text-red-700"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="overflow-hidden p-0">
          <div className="border-b border-slate-200 px-5 py-4">
            <h3 className="text-sm font-bold text-slate-900">
              Music, Pandit &amp; Service Requests ({serviceBookings.length})
            </h3>
          </div>
          {serviceBookings.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">
              No extra service requests yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {serviceBookings.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      {s.service_name}
                    </p>
                    <p className="text-slate-500">
                      {s.event_date_str} · {s.service_category} ·{" "}
                      <span className="capitalize">{s.status}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="tabular-nums font-semibold text-slate-900">
                      {formatNpr(s.price_npr)}
                    </span>
                    {isOwnerOrAdmin && s.status === "pending" && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            handleServiceBookingDecision(s.id, "confirmed")
                          }
                          className="cursor-pointer rounded border border-emerald-200 bg-emerald-50 px-2 py-1 text-emerald-700"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleServiceBookingDecision(s.id, "cancelled")
                          }
                          className="cursor-pointer rounded border border-red-200 bg-red-50 px-2 py-1 text-red-700"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Saved Wedding Plans */}
      <Card className="overflow-hidden p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Saved Wedding Plans &amp; Budget Estimates ({plans.length})
            </h3>
            <p className="text-xs text-slate-500">
              Multi-function budgets created in the Wedding Budget Planner.
            </p>
          </div>
          {!isOwnerOrAdmin && (
            <Button as={Link} to="/plan" className="min-h-9 px-3 text-xs">
              + Create Budget Plan
            </Button>
          )}
        </div>

        {plans.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No saved wedding plans yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  <th className="px-4 py-3">Plan Title</th>
                  {isOwnerOrAdmin && <th className="px-4 py-3">Client</th>}
                  <th className="px-4 py-3">City &amp; Date</th>
                  <th className="px-4 py-3">Guests &amp; Functions</th>
                  <th className="px-4 py-3">Estimated Total</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {plans.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {p.couple_title}
                    </td>
                    {isOwnerOrAdmin && (
                      <td className="px-4 py-3 text-xs text-slate-700">
                        {p.client_name}
                      </td>
                    )}
                    <td className="px-4 py-3 tabular-nums text-xs text-slate-700">
                      {p.city} · {p.event_date_str}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {p.guest_count} guests ·{" "}
                      {(p.functions || []).join(", ") || "Custom"}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-xs">
                      <p className="font-semibold text-slate-900">
                        {formatNpr(p.estimated_total_npr)}
                      </p>
                      <p className="text-slate-500">
                        20% Dep: {formatNpr(p.advance_deposit_npr)}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeletePlan(p.id)}
                        className="cursor-pointer rounded border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {isOwnerOrAdmin && (
        <Card className="overflow-hidden p-0">
          <div className="border-b border-slate-200 px-5 py-4">
            <h3 className="text-base font-bold text-slate-900">
              Partner Onboarding Applications ({applications.length})
            </h3>
          </div>
          {applications.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">
              No partner submissions yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-500 uppercase">
                    <th className="px-4 py-3">Business</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">City &amp; Contact</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applications.map((app) => (
                    <tr key={app.id}>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {app.business_name}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {app.partner_type}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {app.city} · {app.contact_phone}
                      </td>
                      <td className="px-4 py-3 capitalize text-slate-700">
                        {app.status}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateApplication(app.id, "reviewed")
                            }
                            className="cursor-pointer rounded border border-slate-200 px-2 py-1 hover:bg-slate-100"
                          >
                            Reviewed
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateApplication(app.id, "approved")
                            }
                            className="cursor-pointer rounded border border-emerald-200 bg-emerald-50 px-2 py-1 text-emerald-700 hover:bg-emerald-100"
                          >
                            Approve
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {/* Owner/Admin Edit/Add Dress Modal */}
      {dressModal.open && isOwnerOrAdmin && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
            <h3 className="text-lg font-bold text-slate-900">
              {dressModal.id ? "Edit Dress Features" : "Add Wedding Dress"}
            </h3>
            <form onSubmit={handleSaveDress} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Dress Name
                </label>
                <input
                  required
                  value={dressForm.name}
                  onChange={(e) =>
                    setDressForm({ ...dressForm, name: e.target.value })
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Category
                  </label>
                  <select
                    value={dressForm.category}
                    onChange={(e) =>
                      setDressForm({ ...dressForm, category: e.target.value })
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  >
                    <option value="Bride">Bride</option>
                    <option value="Groom">Groom</option>
                    <option value="Cultural Dress">Cultural Dress</option>
                    <option value="Party Wear">Party Wear</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Size Options
                  </label>
                  <input
                    required
                    value={dressForm.size}
                    onChange={(e) =>
                      setDressForm({ ...dressForm, size: e.target.value })
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Rate (NPR)
                  </label>
                  <input
                    type="number"
                    required
                    min={500}
                    value={dressForm.priceNpr}
                    onChange={(e) =>
                      setDressForm({
                        ...dressForm,
                        priceNpr: Number(e.target.value),
                      })
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Deposit (NPR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={dressForm.depositNpr}
                    onChange={(e) =>
                      setDressForm({
                        ...dressForm,
                        depositNpr: Number(e.target.value),
                      })
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Rental Days
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={14}
                    value={dressForm.rentalDays}
                    onChange={(e) =>
                      setDressForm({
                        ...dressForm,
                        rentalDays: Number(e.target.value),
                      })
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Fabric &amp; Styling Details
                </label>
                <textarea
                  rows={2}
                  required
                  value={dressForm.fabricNote}
                  onChange={(e) =>
                    setDressForm({ ...dressForm, fabricNote: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2.5 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDressModal({ open: false, id: null })}
                >
                  Cancel
                </Button>
                <Button type="submit">Save Dress</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Owner/Admin Edit/Add Service Modal */}
      {serviceModal.open && isOwnerOrAdmin && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
            <h3 className="text-lg font-bold text-slate-900">
              {serviceModal.id ? "Edit Service Features" : "Add Wedding Service"}
            </h3>
            <form onSubmit={handleSaveService} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Service Name
                </label>
                <input
                  required
                  value={serviceForm.name}
                  onChange={(e) =>
                    setServiceForm({ ...serviceForm, name: e.target.value })
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Category
                  </label>
                  <input
                    required
                    value={serviceForm.category}
                    onChange={(e) =>
                      setServiceForm({ ...serviceForm, category: e.target.value })
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    City
                  </label>
                  <select
                    value={serviceForm.city}
                    onChange={(e) =>
                      setServiceForm({ ...serviceForm, city: e.target.value })
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  >
                    <option value="Kathmandu">Kathmandu</option>
                    <option value="Lalitpur">Lalitpur</option>
                    <option value="Pokhara">Pokhara</option>
                    <option value="Bhaktapur">Bhaktapur</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Price (NPR)
                  </label>
                  <input
                    type="number"
                    required
                    min={100}
                    value={serviceForm.priceNpr}
                    onChange={(e) =>
                      setServiceForm({
                        ...serviceForm,
                        priceNpr: Number(e.target.value),
                      })
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Unit Label
                  </label>
                  <input
                    required
                    value={serviceForm.unitLabel}
                    onChange={(e) =>
                      setServiceForm({
                        ...serviceForm,
                        unitLabel: e.target.value,
                      })
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Included Features Summary
                </label>
                <textarea
                  rows={2}
                  required
                  value={serviceForm.summary}
                  onChange={(e) =>
                    setServiceForm({ ...serviceForm, summary: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2.5 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setServiceModal({ open: false, id: null })}
                >
                  Cancel
                </Button>
                <Button type="submit">Save Service</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Client Direct Reserve Modal inside Dashboard */}
      {clientReserve && !isOwnerOrAdmin && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
            <h3 className="text-lg font-bold text-slate-900">
              {clientReserve.item.name}
            </h3>
            <form onSubmit={handleClientReserve} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Event Date
                </label>
                <input
                  type="date"
                  required
                  min={TOMORROW_DATE}
                  value={reserveDate}
                  onChange={(e) => setReserveDate(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  {clientReserve.kind === "dress"
                    ? "Selected Size"
                    : "Venue / Location"}
                </label>
                <input
                  type="text"
                  value={reserveExtra}
                  onChange={(e) => setReserveExtra(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Notes
                </label>
                <textarea
                  rows={2}
                  value={reserveNotes}
                  onChange={(e) => setReserveNotes(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2.5 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setClientReserve(null)}
                >
                  Cancel
                </Button>
                <Button type="submit">Confirm Request</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
