import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import CalendarView from "../components/dashboard/CalendarView";
import ReceiptModal from "../components/dashboard/ReceiptModal";
import VenueFormModal from "../components/dashboard/VenueFormModal";
import BookingModal from "../components/landing/BookingModal";
import { useAuth } from "../context/useAuth";
import { apiRequest, formatNpr } from "../utils/api";

const STATUS_BADGE = {
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  approved: "bg-emerald-100 text-emerald-800 border-emerald-200",
  rejected: "bg-red-100 text-red-700 border-red-200",
  cancelled: "bg-stone-200 text-stone-700 border-stone-300",
};

const NAV_TABS = [
  { id: "overview", label: "Overview & Metrics" },
  { id: "requests", label: "Reservation Requests" },
  { id: "calendar", label: "Calendar & Slots" },
  { id: "inventories", label: "Hall Inventories" },
  { id: "billing", label: "Billing & Payouts" },
  { id: "settings", label: "Account & Settings" },
];

export default function Dashboard() {
  const { user, loading: authLoading, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("overview");
  const [bookings, setBookings] = useState([]);
  const [venues, setVenues] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [filterTab, setFilterTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [venueModal, setVenueModal] = useState({ open: false, venue: null });
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [bookingModalVenue, setBookingModalVenue] = useState(null);
  const [adminUsers, setAdminUsers] = useState([]);

  async function refreshDashboard() {
    setError("");
    try {
      const data = await apiRequest("/api/bookings");
      setBookings(data.bookings || []);
      setVenues(data.venues || []);
      setMetrics(data.metrics || null);
    } catch (err) {
      setError(err.message || "Could not load dashboard data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!user) return;
    let active = true;
    apiRequest("/api/bookings")
      .then((data) => {
        if (active) {
          setBookings(data.bookings || []);
          setVenues(data.venues || []);
          setMetrics(data.metrics || null);
          setError("");
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load dashboard data");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    if (user.role === "admin") {
      apiRequest("/api/admin/users")
        .then((data) => {
          if (active) setAdminUsers(data.users || []);
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [user]);

  if (authLoading) {
    return (
      <div className="py-20 text-center text-sm text-stone-600">
        Checking session...
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ message: "Please log in to access your Sajilobihe dashboard." }}
      />
    );
  }

  const isOwnerOrAdmin = user.role === "owner" || user.role === "admin";

  async function handleOwnerDecision(id, status) {
    setError("");
    setStatusMessage("");
    try {
      await apiRequest(`/api/bookings/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setStatusMessage(`Reservation #${id} marked as ${status}.`);
      await refreshDashboard();
    } catch (err) {
      setError(err.message || "Could not update booking status");
    }
  }

  async function handleCancelBooking(id) {
    setError("");
    setStatusMessage("");
    try {
      await apiRequest(`/api/bookings/${id}/cancel`, {
        method: "PATCH",
      });
      setStatusMessage("Reservation request cancelled.");
      await refreshDashboard();
    } catch (err) {
      setError(err.message || "Could not cancel booking");
    }
  }

  async function handleDeleteVenue(venue) {
    if (!window.confirm(`Delete "${venue.name}"? This will remove all associated reservations.`)) {
      return;
    }
    setError("");
    setStatusMessage("");
    try {
      await apiRequest(`/api/venues/${venue.id}`, { method: "DELETE" });
      setStatusMessage(`Venue "${venue.name}" deleted.`);
      await refreshDashboard();
    } catch (err) {
      setError(err.message || "Could not delete venue");
    }
  }

  async function handleRoleChange(targetUserId, role) {
    setError("");
    setStatusMessage("");
    try {
      const data = await apiRequest(`/api/admin/users/${targetUserId}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      });
      setStatusMessage(data.message);
      setAdminUsers((prev) =>
        prev.map((u) => (u.id === targetUserId ? data.user : u)),
      );
    } catch (err) {
      setError(err.message || "Could not update user role");
    }
  }

  function handleExportCsv() {
    const header = [
      "BookingCode",
      "Venue",
      "EventType",
      "EventDate",
      "Shift",
      "Guests",
      "TotalNPR",
      "Advance20PctNPR",
      "Status",
    ];
    const rows = bookings.map((b) => [
      b.booking_code,
      `"${(b.venue_name || "").replace(/"/g, '""')}"`,
      `"${(b.event_type || "").replace(/"/g, '""')}"`,
      b.event_date_str,
      b.shift,
      b.guest_count,
      b.total_amount_npr,
      b.advance_amount_npr,
      b.status,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `sajilobihe-audit-${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  const filteredBookings = bookings.filter((b) => {
    if (filterTab === "pending" && b.status !== "pending") return false;
    if (filterTab === "approved" && b.status !== "approved") return false;
    if (
      filterTab === "closed" &&
      b.status !== "rejected" &&
      b.status !== "cancelled"
    ) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const hay = `${b.booking_code} ${b.venue_name} ${b.client_name || ""} ${b.event_type}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const pendingCount = bookings.filter((b) => b.status === "pending").length;
  const approvedCount = bookings.filter((b) => b.status === "approved").length;
  const closedCount = bookings.filter(
    (b) => b.status === "rejected" || b.status === "cancelled",
  ).length;

  const initials = (user.name || "SB")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#f6f3ee]">
      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
        {/* Left Portal Sidebar (Matching PDF Figure 3) */}
        <aside className="flex w-full flex-col justify-between border-b border-stone-200 bg-white p-5 lg:min-h-[calc(100vh-4rem)] lg:w-64 lg:shrink-0 lg:border-r lg:border-b-0">
          <div>
            <div className="border-b border-stone-100 pb-4">
              <p className="font-serif text-xl font-bold text-stone-900">
                Sajilobihe
              </p>
              <p className="text-[11px] font-bold tracking-widest text-brand-700 uppercase">
                {user.role === "admin"
                  ? "Admin Portal"
                  : isOwnerOrAdmin
                    ? "Owner Portal"
                    : "Client Portal"}
              </p>
            </div>

            <p className="mt-5 px-2 text-[10px] font-bold tracking-widest text-stone-400 uppercase">
              {isOwnerOrAdmin ? "Venue Management" : "Wedding Planning"}
            </p>

            <nav className="mt-2 flex flex-wrap gap-1 lg:flex-col">
              {NAV_TABS.map((tab) => {
                const active = activeTab === tab.id;
                const label =
                  !isOwnerOrAdmin && tab.id === "requests"
                    ? "My Reservations"
                    : !isOwnerOrAdmin && tab.id === "inventories"
                      ? "Verified Venues"
                      : tab.label;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`cursor-pointer rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-colors ${
                      active
                        ? "bg-espresso-900 text-white shadow-xs"
                        : "text-stone-700 hover:bg-stone-100"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
              {user.role === "admin" && (
                <button
                  type="button"
                  onClick={() => setActiveTab("rbac")}
                  className={`cursor-pointer rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-colors ${
                    activeTab === "rbac"
                      ? "bg-espresso-900 text-white shadow-xs"
                      : "text-stone-700 hover:bg-stone-100"
                  }`}
                >
                  RBAC &amp; Users
                </button>
              )}
            </nav>
          </div>

          <div className="mt-6 hidden rounded-2xl border border-stone-200 bg-[#faf7f2] p-3.5 lg:block">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-espresso-900 text-xs font-bold text-amber-300">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-stone-900">
                  {user.name}
                </p>
                <p className="truncate text-xs text-stone-500 capitalize">
                  {user.role === "owner"
                    ? venues[0]?.name || "Venue Host"
                    : "Verified Client"}
                </p>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <Button
                as={Link}
                to="/"
                variant="outline"
                className="min-h-9 flex-1 px-2 text-xs"
              >
                Client View
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={handleLogout}
                className="min-h-9 px-2.5 text-xs text-red-700 hover:bg-red-50"
              >
                Log out
              </Button>
            </div>
          </div>
        </aside>

        {/* Main Command Workspace */}
        <div className="flex-1 p-5 sm:p-8">
          {/* Top Status Strip */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-xs">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 font-bold text-emerald-700">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Wedding Season Live · Mangsir &amp; Baisakh
              </span>
            </div>
            <div className="flex items-center gap-4 text-stone-600">
              <span>Admin Desk: +977 1 4429900</span>
              <Link
                to="/"
                className="font-semibold text-brand-700 hover:underline"
              >
                Explore Public Site →
              </Link>
            </div>
          </div>

          {/* Hub Title Banner (Matching PDF Figure 3) */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-bold tracking-wider text-brand-700 uppercase">
                Venue Hub · Kathmandu Valley · Active Season: Mangsir Wedding Rush
              </p>
              <h1 className="mt-1 font-serif text-3xl font-bold text-stone-900">
                {isOwnerOrAdmin
                  ? venues[0]?.name || "Banquet & Convention Command"
                  : "My Wedding Venue Command"}
              </h1>
              <p className="mt-1 text-sm text-stone-600">
                {isOwnerOrAdmin
                  ? "Central administrative command for wedding slots, catering inventory & escrow advances."
                  : "Track your Muhurat slot locks, itemized NPR tariffs, and 20% advance escrow deposits."}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {isOwnerOrAdmin ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setActiveTab("inventories");
                    setVenueModal({ open: true, venue: null });
                  }}
                >
                  + List New Venue
                </Button>
              ) : (
                <Button as={Link} to="/#venues" variant="outline">
                  + Book Another Venue
                </Button>
              )}
              <Button type="button" onClick={handleExportCsv}>
                Export Audit Report
              </Button>
            </div>
          </div>

          {error && (
            <div className="mt-5">
              <Alert type="error">{error}</Alert>
            </div>
          )}
          {statusMessage && (
            <div className="mt-5">
              <Alert type="success">{statusMessage}</Alert>
            </div>
          )}

          {/* 4 KPI Metric Cards (Overview & Billing) */}
          {(activeTab === "overview" || activeTab === "billing") && metrics && (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Card className="p-5">
                <p className="text-[11px] font-bold tracking-wider text-stone-500 uppercase">
                  {isOwnerOrAdmin
                    ? "Total Seasonal Revenue"
                    : "Total Committed Budget"}
                </p>
                <p className="mt-2 font-serif text-2xl font-bold text-stone-900">
                  {formatNpr(
                    isOwnerOrAdmin
                      ? metrics.totalConfirmedRevenue
                      : metrics.totalCommitted,
                  )}
                </p>
                <p className="mt-2 text-xs font-semibold text-emerald-700">
                  ↑ Verified NPR Gross Commitment
                </p>
              </Card>

              <Card className="p-5">
                <p className="text-[11px] font-bold tracking-wider text-stone-500 uppercase">
                  Active Confirmed Bookings
                </p>
                <p className="mt-2 font-serif text-2xl font-bold text-stone-900">
                  {metrics.activeConfirmedCount} Dates Locked
                </p>
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-stone-100">
                  <div
                    className="h-full rounded-full bg-espresso-900"
                    style={{
                      width: `${Math.min(100, Math.max(20, metrics.activeConfirmedCount * 25))}%`,
                    }}
                  />
                </div>
              </Card>

              <Card className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[11px] font-bold tracking-wider text-stone-500 uppercase">
                    Pending Reservations
                  </p>
                  {metrics.pendingCount > 0 && (
                    <span className="rounded bg-red-50 px-1.5 py-0.5 text-[10px] font-bold text-red-700">
                      Action Required
                    </span>
                  )}
                </div>
                <p className="mt-2 font-serif text-2xl font-bold text-stone-900">
                  {metrics.pendingCount} Inquiries
                </p>
                <p className="mt-2 text-xs text-amber-800">
                  Sahit Dates Rush · Review promptly
                </p>
              </Card>

              <Card className="p-5">
                <p className="text-[11px] font-bold tracking-wider text-stone-500 uppercase">
                  {isOwnerOrAdmin
                    ? "Average Advance Collected"
                    : "Escrow Advance Locked"}
                </p>
                <p className="mt-2 font-serif text-2xl font-bold text-stone-900">
                  {formatNpr(
                    isOwnerOrAdmin
                      ? metrics.averageAdvance
                      : metrics.escrowLocked,
                  )}
                </p>
                <p className="mt-2 text-xs font-semibold text-emerald-700">
                  Sajilobihe Escrow 100% Guaranteed
                </p>
              </Card>
            </div>
          )}

          {/* Calendar & Slots Tab */}
          {activeTab === "calendar" && (
            <div className="mt-6">
              <CalendarView
                venues={venues}
                bookings={bookings}
                onBookVenue={(v) => setBookingModalVenue(v)}
              />
            </div>
          )}

          {/* Hall Inventories Tab */}
          {activeTab === "inventories" && (
            <div className="mt-6 space-y-6">
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {venues.map((v) => {
                  const canManageVenue =
                    user.role === "admin" ||
                    (user.role === "owner" && v.owner_id === user.id);
                  return (
                    <Card key={v.id} className="flex flex-col justify-between p-5">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700">
                            ✓ {v.badge}
                          </span>
                          <span className="font-bold text-stone-700">
                            ★ {v.rating}
                          </span>
                        </div>
                        <Link
                          to={`/venues/${v.id}`}
                          className="mt-3 block font-serif text-lg font-bold text-stone-900 hover:text-brand-700"
                        >
                          {v.name}
                        </Link>
                        <p className="text-xs text-stone-500">📍 {v.address}</p>
                        <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg bg-stone-50 p-2.5 text-xs">
                          <div>
                            <span className="text-stone-500">Capacity:</span>{" "}
                            <strong>
                              {v.capacity_min}–{v.capacity_max}
                            </strong>
                          </div>
                          <div>
                            <span className="text-stone-500">Plate:</span>{" "}
                            <strong>{formatNpr(v.price_per_plate_npr)}</strong>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3">
                        <span className="text-sm font-extrabold text-stone-900">
                          {formatNpr(v.base_price_npr)}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {canManageVenue && (
                            <>
                              <Button
                                type="button"
                                variant="outline"
                                className="min-h-9 px-2.5 text-xs"
                                onClick={() =>
                                  setVenueModal({ open: true, venue: v })
                                }
                              >
                                Edit
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                className="min-h-9 border-red-200 px-2.5 text-xs text-red-700 hover:bg-red-50"
                                onClick={() => handleDeleteVenue(v)}
                              >
                                Delete
                              </Button>
                            </>
                          )}
                          <Button
                            type="button"
                            variant="dark"
                            className="min-h-9 px-3 text-xs"
                            onClick={() => setBookingModalVenue(v)}
                          >
                            Reserve
                          </Button>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {/* Admin RBAC & User Management Tab */}
          {activeTab === "rbac" && user.role === "admin" && (
            <Card className="mt-6 overflow-hidden p-0">
              <div className="border-b border-stone-200 px-5 py-4">
                <h2 className="font-serif text-xl font-bold text-stone-900">
                  Admin RBAC &amp; User Role Management
                </h2>
                <p className="mt-1 text-xs text-stone-600">
                  Assign Client, Venue Owner, or Admin privileges across
                  registered Sajilobihe accounts.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-stone-200 bg-stone-50 text-[11px] font-bold tracking-wider text-stone-500 uppercase">
                      <th className="px-5 py-3">ID</th>
                      <th className="px-4 py-3">Name &amp; Contact</th>
                      <th className="px-4 py-3">Terms Accepted</th>
                      <th className="px-4 py-3">Current Role</th>
                      <th className="px-5 py-3 text-right">Change Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {adminUsers.map((u) => (
                      <tr key={u.id}>
                        <td className="px-5 py-3.5 font-mono text-xs text-stone-500">
                          #{u.id}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-bold text-stone-900">{u.name}</p>
                          <p className="text-xs text-stone-500">{u.email}</p>
                        </td>
                        <td className="px-4 py-3.5 text-xs">
                          {u.terms_accepted ? (
                            <span className="font-semibold text-emerald-700">
                              Verified ✓
                            </span>
                          ) : (
                            <span className="text-stone-500">Pending</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-bold text-brand-700 capitalize">
                            {u.role}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <select
                            aria-label={`Change role for ${u.name}`}
                            value={u.role}
                            disabled={u.id === user.id}
                            onChange={(e) =>
                              handleRoleChange(u.id, e.target.value)
                            }
                            className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-800 disabled:opacity-50"
                          >
                            <option value="client">Client</option>
                            <option value="owner">Owner</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {/* Account & Settings Tab */}
          {activeTab === "settings" && (
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <Card>
                <h2 className="font-serif text-xl font-bold text-stone-900">
                  Account &amp; Compliance Profile
                </h2>
                <div className="mt-4 space-y-3 text-sm">
                  <div className="flex justify-between border-b border-stone-100 py-2">
                    <span className="text-stone-500">Full Name</span>
                    <span className="font-semibold text-stone-900">
                      {user.name}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-stone-100 py-2">
                    <span className="text-stone-500">Email</span>
                    <span className="font-semibold text-stone-900">
                      {user.email}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-stone-100 py-2">
                    <span className="text-stone-500">Phone</span>
                    <span className="font-semibold text-stone-900">
                      {user.phone || "Not provided"}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-stone-100 py-2">
                    <span className="text-stone-500">Role Access</span>
                    <span className="font-semibold text-brand-700 capitalize">
                      {user.role}
                    </span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-stone-500">Terms &amp; Conditions</span>
                    <Link
                      to="/terms"
                      className="font-semibold text-emerald-700 hover:underline"
                    >
                      {user.terms_accepted ? "Accepted & Verified ✓" : "Review Terms"}
                    </Link>
                  </div>
                </div>
              </Card>

              <Card>
                <h2 className="font-serif text-xl font-bold text-stone-900">
                  Role-Based Access Control (RBAC)
                </h2>
                <p className="mt-1 text-xs text-stone-600">
                  Your current session role is{" "}
                  <strong className="text-brand-700 uppercase">
                    {user.role}
                  </strong>
                  .
                </p>
                <div className="mt-4 space-y-2.5 text-xs">
                  <div className="rounded-xl border border-stone-200 bg-stone-50 p-3">
                    <p className="font-bold text-stone-900">Client</p>
                    <p className="mt-0.5 text-stone-600">
                      Browse venues, lock booking slots, cancel own bookings.
                      Blocked from Venue CRUD (`403 Forbidden`).
                    </p>
                  </div>
                  <div className="rounded-xl border border-stone-200 bg-stone-50 p-3">
                    <p className="font-bold text-stone-900">Venue Owner</p>
                    <p className="mt-0.5 text-stone-600">
                      Create, Edit &amp; Delete only their own venues; approve
                      or reject reservations for their venues.
                    </p>
                  </div>
                  <div className="rounded-xl border border-stone-200 bg-stone-50 p-3">
                    <p className="font-bold text-stone-900">Administrator</p>
                    <p className="mt-0.5 text-stone-600">
                      Full CRUD across all venues &amp; bookings, plus RBAC role
                      assignment under `RBAC &amp; Users`.
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          )}

          {/* Reservation Requests / Billing Table (Overview, Requests, Billing) */}
          {(activeTab === "overview" ||
            activeTab === "requests" ||
            activeTab === "billing") && (
            <Card className="mt-6 overflow-hidden p-0">
              <div className="flex flex-col justify-between gap-3 border-b border-stone-200 bg-white px-5 py-4 lg:flex-row lg:items-center">
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { id: "all", label: `All Requests (${bookings.length})` },
                    { id: "pending", label: `Pending Action (${pendingCount})` },
                    { id: "approved", label: `Approved (${approvedCount})` },
                    { id: "closed", label: `Closed (${closedCount})` },
                  ].map((pill) => (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => setFilterTab(pill.id)}
                      className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                        filterTab === pill.id
                          ? "bg-espresso-900 text-white"
                          : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                      }`}
                    >
                      {pill.label}
                    </button>
                  ))}
                </div>

                <input
                  type="search"
                  placeholder="Search by Booking ID, Venue, or Client..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="min-h-10 w-full rounded-lg border border-stone-300 px-3 text-xs outline-none focus:border-brand-600 lg:w-72"
                />
              </div>

              {loading ? (
                <p className="py-12 text-center text-sm text-stone-500">
                  Loading reservations...
                </p>
              ) : filteredBookings.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-sm text-stone-600">
                    No reservations match the current filter.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[780px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-stone-200 bg-stone-50 text-[11px] font-bold tracking-wider text-stone-500 uppercase">
                        <th className="px-5 py-3">Request ID</th>
                        <th className="px-4 py-3">
                          {isOwnerOrAdmin ? "Client & Contact" : "Wedding Venue"}
                        </th>
                        <th className="px-4 py-3">Event &amp; Capacity</th>
                        <th className="px-4 py-3">Date &amp; Slot</th>
                        <th className="px-4 py-3">Bill &amp; Escrow Deposit</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-5 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {filteredBookings.map((b) => (
                        <tr key={b.id} className="hover:bg-stone-50/70">
                          <td className="px-5 py-4 font-mono text-xs font-bold text-stone-700">
                            #{b.booking_code}
                          </td>
                          <td className="px-4 py-4">
                            {isOwnerOrAdmin ? (
                              <>
                                <p className="font-bold text-stone-900">
                                  {b.client_name || "Client"}
                                </p>
                                <p className="text-xs text-stone-500">
                                  {b.client_phone || b.client_email}
                                </p>
                                <p className="text-[11px] font-medium text-brand-700">
                                  {b.venue_name}
                                </p>
                              </>
                            ) : (
                              <>
                                <p className="font-bold text-stone-900">
                                  {b.venue_name}
                                </p>
                                <p className="text-xs text-stone-500">
                                  {b.venue_city}
                                </p>
                              </>
                            )}
                          </td>
                          <td className="px-4 py-4">
                            <p className="font-semibold text-stone-900">
                              {b.event_type}
                            </p>
                            <p className="text-xs text-stone-500">
                              {b.guest_count} pax
                            </p>
                          </td>
                          <td className="px-4 py-4">
                            <p className="font-bold text-stone-900">
                              {b.event_date_str}
                            </p>
                            <p className="text-xs text-stone-500 capitalize">
                              {b.shift === "evening"
                                ? "Evening Shift (4:00 PM - 11:00 PM)"
                                : "Day Shift (8:00 AM - 3:00 PM)"}
                            </p>
                          </td>
                          <td className="px-4 py-4">
                            <p className="font-bold text-stone-900">
                              {formatNpr(b.total_amount_npr)}
                            </p>
                            <p className="text-xs font-medium text-emerald-700">
                              Advance: {formatNpr(b.advance_amount_npr)} (20%)
                            </p>
                          </td>
                          <td className="px-4 py-4">
                            <span
                              className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold capitalize ${
                                STATUS_BADGE[b.status] ||
                                "bg-stone-100 text-stone-700"
                              }`}
                            >
                              {b.status}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-right">
                            <div className="flex justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setSelectedReceipt(b)}
                                className="cursor-pointer rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                              >
                                Receipt
                              </button>

                              {isOwnerOrAdmin && b.status === "pending" && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleOwnerDecision(b.id, "approved")
                                    }
                                    className="cursor-pointer rounded-lg bg-emerald-700 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                                  >
                                    Approve
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleOwnerDecision(b.id, "rejected")
                                    }
                                    className="cursor-pointer rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                                  >
                                    Reject
                                  </button>
                                </>
                              )}

                              {!isOwnerOrAdmin &&
                                (b.status === "pending" ||
                                  b.status === "approved") && (
                                  <button
                                    type="button"
                                    onClick={() => handleCancelBooking(b.id)}
                                    className="cursor-pointer rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                                  >
                                    Cancel
                                  </button>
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
          )}
        </div>
      </div>

      {venueModal.open && (
        <VenueFormModal
          initialVenue={venueModal.venue}
          onClose={() => setVenueModal({ open: false, venue: null })}
          onSaved={(data) => {
            setVenueModal({ open: false, venue: null });
            setStatusMessage(data.message || "Venue saved.");
            refreshDashboard();
          }}
        />
      )}

      {selectedReceipt && (
        <ReceiptModal
          booking={selectedReceipt}
          onClose={() => setSelectedReceipt(null)}
        />
      )}

      {bookingModalVenue && (
        <BookingModal
          venue={bookingModalVenue}
          onClose={() => {
            setBookingModalVenue(null);
            refreshDashboard();
          }}
        />
      )}
    </div>
  );
}
