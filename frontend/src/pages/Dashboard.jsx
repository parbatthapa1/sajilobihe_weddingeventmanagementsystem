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
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
  cancelled: "bg-slate-100 text-slate-700 border-slate-200",
};

const NAV_TABS = [
  { id: "overview", label: "Dashboard" },
  { id: "requests", label: "Bookings" },
  { id: "calendar", label: "Calendar & Slots" },
  { id: "inventories", label: "Venues" },
  { id: "settings", label: "Profile & RBAC" },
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
  const [venueViewMode, setVenueViewMode] = useState("table");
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
      <div className="py-20 text-center text-sm text-slate-600">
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
    if (
      !window.confirm(
        `Delete "${venue.name}"? This will remove all associated reservations.`,
      )
    ) {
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
    link.download = `sajilobihe-report-${new Date().toISOString().split("T")[0]}.csv`;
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
      const hay =
        `${b.booking_code} ${b.venue_name} ${b.client_name || ""} ${b.event_type}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const filteredVenues = venues.filter((v) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return `${v.name} ${v.city} ${v.address} ${v.style}`
      .toLowerCase()
      .includes(q);
  });

  const filteredUsers = adminUsers.filter((u) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return `${u.name} ${u.email} ${u.role}`.toLowerCase().includes(q);
  });

  const pendingCount = bookings.filter((b) => b.status === "pending").length;
  const approvedCount = bookings.filter((b) => b.status === "approved").length;
  const closedCount = bookings.filter(
    (b) => b.status === "rejected" || b.status === "cancelled",
  ).length;

  const grossCapacity = venues.reduce(
    (sum, v) => sum + Number(v.capacity_max || 0),
    0,
  );

  // City & Style breakdown for Figma-style progress bars
  const cityCounts = venues.reduce((acc, v) => {
    acc[v.city] = (acc[v.city] || 0) + 1;
    return acc;
  }, {});
  const styleCounts = venues.reduce((acc, v) => {
    acc[v.style] = (acc[v.style] || 0) + 1;
    return acc;
  }, {});

  const initials = (user.name || "SB")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50">
      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
        {/* Left Sidebar (Figma Frames 2-4) */}
        <aside className="flex w-full flex-col justify-between border-b border-slate-200 bg-white p-4 lg:min-h-[calc(100vh-4rem)] lg:w-60 lg:shrink-0 lg:border-r lg:border-b-0">
          <div>
            <div className="border-b border-slate-100 pb-3">
              <p className="text-base font-bold text-slate-900">Sajilobihe</p>
              <p className="text-xs font-medium text-brand-600 capitalize">
                {user.role} Console
              </p>
            </div>

            <p className="mt-4 px-2 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
              Navigation
            </p>

            <nav className="mt-2 flex flex-wrap gap-1 lg:flex-col">
              {NAV_TABS.map((tab) => {
                const active = activeTab === tab.id;
                const label =
                  !isOwnerOrAdmin && tab.id === "requests"
                    ? "My Bookings"
                    : tab.label;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`cursor-pointer rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                      active
                        ? "bg-brand-600 text-white"
                        : "text-slate-700 hover:bg-slate-100"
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
                  className={`cursor-pointer rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                    activeTab === "rbac"
                      ? "bg-brand-600 text-white"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  Users &amp; RBAC
                </button>
              )}
            </nav>
          </div>

          <div className="mt-6 hidden rounded-lg border border-slate-200 bg-slate-50 p-3 lg:block">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-slate-900">
                  {user.name}
                </p>
                <p className="truncate text-[11px] text-slate-500 capitalize">
                  {user.role}
                </p>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <Button
                as={Link}
                to="/venues"
                variant="outline"
                className="min-h-8 flex-1 px-2 text-xs"
              >
                Public Site
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={handleLogout}
                className="min-h-8 px-2 text-xs text-red-600 hover:bg-red-50"
              >
                Logout
              </Button>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex-1 p-5 sm:p-6">
          {/* Top Bar (Figma Frames 2-4) */}
          <div className="mb-5 flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 sm:flex-row sm:items-center">
            <input
              type="search"
              placeholder="Search venues, bookings, or users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="min-h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-brand-600 focus:bg-white sm:max-w-sm"
            />
            <div className="flex items-center justify-between gap-3 text-xs text-slate-600 sm:justify-end">
              <span className="rounded bg-slate-100 px-2.5 py-1 font-semibold text-slate-700 capitalize">
                Role: {user.role}
              </span>
              <span className="font-medium text-slate-700">{user.name}</span>
            </div>
          </div>

          {/* Page Header */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase">
                {activeTab === "inventories"
                  ? "Inventory Operations"
                  : activeTab === "rbac"
                    ? "Directory & Permissions"
                    : "Operational Overview"}
              </p>
              <h1 className="mt-0.5 text-2xl font-bold text-slate-900">
                {activeTab === "inventories"
                  ? "Venue Management"
                  : activeTab === "rbac"
                    ? "User Management"
                    : `Welcome back, ${user.name}`}
              </h1>
            </div>

            <div className="flex flex-wrap gap-2">
              {isOwnerOrAdmin ? (
                <Button
                  type="button"
                  onClick={() => {
                    setActiveTab("inventories");
                    setVenueModal({ open: true, venue: null });
                  }}
                >
                  + Add New Venue
                </Button>
              ) : (
                <Button as={Link} to="/venues">
                  + New Booking
                </Button>
              )}
              <Button type="button" variant="outline" onClick={handleExportCsv}>
                Export CSV
              </Button>
            </div>
          </div>

          {error && (
            <div className="mt-4">
              <Alert type="error">{error}</Alert>
            </div>
          )}
          {statusMessage && (
            <div className="mt-4">
              <Alert type="success">{statusMessage}</Alert>
            </div>
          )}

          {/* KPI Cards Row (Figma Frame 3) */}
          {activeTab === "overview" && metrics && (
            <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Card className="p-4">
                <p className="text-xs font-medium text-slate-500">
                  Listed Venues
                </p>
                <p className="mt-1.5 text-2xl font-bold text-slate-900">
                  {venues.length}
                </p>
                <div className="mt-3 h-1.5 w-full rounded-full bg-slate-100">
                  <div className="h-full w-3/4 rounded-full bg-brand-600" />
                </div>
              </Card>

              <Card className="p-4">
                <p className="text-xs font-medium text-slate-500">
                  Confirmed Bookings
                </p>
                <p className="mt-1.5 text-2xl font-bold text-slate-900">
                  {metrics.activeConfirmedCount}
                </p>
                <div className="mt-3 h-1.5 w-full rounded-full bg-slate-100">
                  <div className="h-full w-2/3 rounded-full bg-emerald-600" />
                </div>
              </Card>

              <Card className="p-4">
                <p className="text-xs font-medium text-slate-500">
                  Pending Approval
                </p>
                <p className="mt-1.5 text-2xl font-bold text-slate-900">
                  {metrics.pendingCount}
                </p>
                <div className="mt-3 h-1.5 w-full rounded-full bg-slate-100">
                  <div className="h-full w-1/3 rounded-full bg-amber-500" />
                </div>
              </Card>

              <Card className="p-4">
                <p className="text-xs font-medium text-slate-500">
                  {isOwnerOrAdmin ? "Confirmed Revenue" : "Committed Budget"}
                </p>
                <p className="mt-1.5 text-2xl font-bold text-slate-900">
                  {formatNpr(
                    isOwnerOrAdmin
                      ? metrics.totalConfirmedRevenue
                      : metrics.totalCommitted,
                  )}
                </p>
                <div className="mt-3 h-1.5 w-full rounded-full bg-slate-100">
                  <div className="h-full w-4/5 rounded-full bg-slate-700" />
                </div>
              </Card>
            </div>
          )}

          {/* Calendar & Slots Tab */}
          {activeTab === "calendar" && (
            <div className="mt-5">
              <CalendarView
                venues={venues}
                onBookVenue={(v) => setBookingModalVenue(v)}
              />
            </div>
          )}

          {/* Venue Management Tab (Figma Frame 4) */}
          {activeTab === "inventories" && (
            <div className="mt-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs">
                <div className="flex flex-wrap gap-6">
                  <div>
                    <span className="text-slate-500">Total Listings: </span>
                    <strong className="text-slate-900">
                      {filteredVenues.length} Venues
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Gross Capacity: </span>
                    <strong className="text-slate-900">
                      {grossCapacity.toLocaleString()} Pax
                    </strong>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setVenueViewMode("table")}
                    className={`cursor-pointer rounded px-2.5 py-1 font-medium ${
                      venueViewMode === "table"
                        ? "bg-brand-600 text-white"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    Table View
                  </button>
                  <button
                    type="button"
                    onClick={() => setVenueViewMode("grid")}
                    className={`cursor-pointer rounded px-2.5 py-1 font-medium ${
                      venueViewMode === "grid"
                        ? "bg-brand-600 text-white"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    Card View
                  </button>
                </div>
              </div>

              {venueViewMode === "table" ? (
                <Card className="overflow-hidden p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                          <th className="px-4 py-3">ID</th>
                          <th className="px-4 py-3">Venue &amp; Address</th>
                          <th className="px-4 py-3">Category</th>
                          <th className="px-4 py-3">City</th>
                          <th className="px-4 py-3">Pricing (NPR)</th>
                          <th className="px-4 py-3">Capacity</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredVenues.map((v) => {
                          const canManageVenue =
                            user.role === "admin" ||
                            (user.role === "owner" && v.owner_id === user.id);
                          return (
                            <tr key={v.id} className="hover:bg-slate-50">
                              <td className="px-4 py-3 font-mono text-xs text-slate-500">
                                #VEN-{String(v.id).padStart(2, "0")}
                              </td>
                              <td className="px-4 py-3">
                                <Link
                                  to={`/venues/${v.id}`}
                                  className="font-semibold text-slate-900 hover:text-brand-600"
                                >
                                  {v.name}
                                </Link>
                                <p className="text-xs text-slate-500">
                                  {v.address}
                                </p>
                              </td>
                              <td className="px-4 py-3 text-xs">
                                <span className="rounded bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                                  {v.style}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-xs text-slate-700">
                                {v.city}
                              </td>
                              <td className="px-4 py-3 text-xs">
                                <p className="font-semibold text-slate-900">
                                  {formatNpr(v.base_price_npr)}
                                </p>
                                <p className="text-slate-500">
                                  {formatNpr(v.price_per_plate_npr)} / plate
                                </p>
                              </td>
                              <td className="px-4 py-3 text-xs font-medium text-slate-700">
                                {v.capacity_min} - {v.capacity_max} Pax
                              </td>
                              <td className="px-4 py-3 text-right">
                                <div className="flex justify-end gap-1.5">
                                  {canManageVenue && (
                                    <>
                                      <Button
                                        type="button"
                                        variant="outline"
                                        className="min-h-8 px-2.5 text-xs"
                                        onClick={() =>
                                          setVenueModal({ open: true, venue: v })
                                        }
                                      >
                                        Edit
                                      </Button>
                                      <Button
                                        type="button"
                                        variant="outline"
                                        className="min-h-8 border-red-200 px-2.5 text-xs text-red-700 hover:bg-red-50"
                                        onClick={() => handleDeleteVenue(v)}
                                      >
                                        Delete
                                      </Button>
                                    </>
                                  )}
                                  <Button
                                    type="button"
                                    className="min-h-8 px-2.5 text-xs"
                                    onClick={() => setBookingModalVenue(v)}
                                  >
                                    Book
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </Card>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {filteredVenues.map((v) => {
                    const canManageVenue =
                      user.role === "admin" ||
                      (user.role === "owner" && v.owner_id === user.id);
                    return (
                      <Card
                        key={v.id}
                        className="flex flex-col justify-between p-4"
                      >
                        <div>
                          <div className="flex items-center justify-between text-xs">
                            <span className="rounded bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700">
                              {v.badge}
                            </span>
                            <span className="font-semibold text-slate-700">
                              Rating {v.rating}
                            </span>
                          </div>
                          <Link
                            to={`/venues/${v.id}`}
                            className="mt-2.5 block text-base font-bold text-slate-900 hover:text-brand-600"
                          >
                            {v.name}
                          </Link>
                          <p className="text-xs text-slate-500">{v.address}</p>
                          <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-2 text-xs">
                            <div>
                              <span className="text-slate-500">Capacity: </span>
                              <strong>
                                {v.capacity_min}-{v.capacity_max}
                              </strong>
                            </div>
                            <div>
                              <span className="text-slate-500">Plate: </span>
                              <strong>
                                {formatNpr(v.price_per_plate_npr)}
                              </strong>
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                          <span className="text-sm font-bold text-slate-900">
                            {formatNpr(v.base_price_npr)}
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {canManageVenue && (
                              <>
                                <Button
                                  type="button"
                                  variant="outline"
                                  className="min-h-8 px-2.5 text-xs"
                                  onClick={() =>
                                    setVenueModal({ open: true, venue: v })
                                  }
                                >
                                  Edit
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  className="min-h-8 border-red-200 px-2.5 text-xs text-red-700 hover:bg-red-50"
                                  onClick={() => handleDeleteVenue(v)}
                                >
                                  Delete
                                </Button>
                              </>
                            )}
                            <Button
                              type="button"
                              className="min-h-8 px-2.5 text-xs"
                              onClick={() => setBookingModalVenue(v)}
                            >
                              Book
                            </Button>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* User Management Tab (Figma Frame 2 - Admin Only) */}
          {activeTab === "rbac" && user.role === "admin" && (
            <Card className="mt-5 overflow-hidden p-0">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Registered Users &amp; Roles
                  </h2>
                  <p className="text-xs text-slate-500">
                    Assign Client, Owner, or Admin access levels.
                  </p>
                </div>
                <span className="rounded bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                  Total Users: {filteredUsers.length}
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                      <th className="px-5 py-3">User ID</th>
                      <th className="px-4 py-3">Name &amp; Email</th>
                      <th className="px-4 py-3">Terms Status</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-5 py-3 text-right">Change Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3 font-mono text-xs text-slate-500">
                          USR-{String(u.id).padStart(3, "0")}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-900">
                            {u.name}
                          </p>
                          <p className="text-xs text-slate-500">{u.email}</p>
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <span
                            className={`rounded px-2 py-0.5 font-medium ${
                              u.terms_accepted
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {u.terms_accepted ? "Accepted" : "Pending"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 capitalize">
                            {u.role}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <select
                            aria-label={`Change role for ${u.name}`}
                            value={u.role}
                            disabled={u.id === user.id}
                            onChange={(e) =>
                              handleRoleChange(u.id, e.target.value)
                            }
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 disabled:opacity-50"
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

          {/* Profile & RBAC Matrix Tab */}
          {activeTab === "settings" && (
            <div className="mt-5 grid gap-5 lg:grid-cols-2">
              <Card>
                <h2 className="text-base font-bold text-slate-900">
                  Account Profile
                </h2>
                <div className="mt-4 space-y-2.5 text-sm">
                  <div className="flex justify-between border-b border-slate-100 py-2">
                    <span className="text-slate-500">Full Name</span>
                    <span className="font-semibold text-slate-900">
                      {user.name}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-slate-100 py-2">
                    <span className="text-slate-500">Email</span>
                    <span className="font-semibold text-slate-900">
                      {user.email}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-slate-100 py-2">
                    <span className="text-slate-500">Phone</span>
                    <span className="font-semibold text-slate-900">
                      {user.phone || "Not provided"}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-slate-100 py-2">
                    <span className="text-slate-500">Role Access</span>
                    <span className="font-semibold text-brand-600 capitalize">
                      {user.role}
                    </span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-500">Terms &amp; Conditions</span>
                    <Link
                      to="/terms"
                      className="font-semibold text-emerald-700 hover:underline"
                    >
                      {user.terms_accepted ? "Accepted" : "Review Terms"}
                    </Link>
                  </div>
                </div>
              </Card>

              <Card>
                <h2 className="text-base font-bold text-slate-900">
                  Role-Based Access Control (RBAC)
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Active role:{" "}
                  <strong className="text-brand-600 uppercase">
                    {user.role}
                  </strong>
                </p>
                <div className="mt-4 space-y-2.5 text-xs">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <p className="font-bold text-slate-900">Client</p>
                    <p className="mt-0.5 text-slate-600">
                      Browse venues, book slots, cancel own pending requests.
                      Blocked from Venue CRUD (HTTP 403).
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <p className="font-bold text-slate-900">Venue Owner</p>
                    <p className="mt-0.5 text-slate-600">
                      Create, edit, and delete only their own venues; approve or
                      reject reservations for their venues.
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <p className="font-bold text-slate-900">Administrator</p>
                    <p className="mt-0.5 text-slate-600">
                      Full CRUD across all venues and bookings, plus user role
                      management in Users &amp; RBAC.
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          )}

          {/* Overview & Bookings Workspace (Figma Frame 3) */}
          {(activeTab === "overview" || activeTab === "requests") && (
            <div className="mt-5 grid gap-5 lg:grid-cols-12">
              <div
                className={
                  activeTab === "overview" ? "lg:col-span-8" : "lg:col-span-12"
                }
              >
                <Card className="overflow-hidden p-0">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
                    <h2 className="text-base font-bold text-slate-900">
                      {isOwnerOrAdmin ? "Recent Bookings" : "My Bookings"}
                    </h2>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {[
                        { id: "all", label: `All (${bookings.length})` },
                        { id: "pending", label: `Pending (${pendingCount})` },
                        {
                          id: "approved",
                          label: `Confirmed (${approvedCount})`,
                        },
                        { id: "closed", label: `Closed (${closedCount})` },
                      ].map((pill) => (
                        <button
                          key={pill.id}
                          type="button"
                          onClick={() => setFilterTab(pill.id)}
                          className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                            filterTab === pill.id
                              ? "bg-brand-600 text-white"
                              : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                          }`}
                        >
                          {pill.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {loading ? (
                    <p className="py-10 text-center text-sm text-slate-500">
                      Loading bookings...
                    </p>
                  ) : filteredBookings.length === 0 ? (
                    <div className="py-10 text-center text-sm text-slate-500">
                      No bookings found.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                            <th className="px-4 py-2.5">Booking ID</th>
                            <th className="px-4 py-2.5">
                              {isOwnerOrAdmin ? "Client / Venue" : "Venue"}
                            </th>
                            <th className="px-4 py-2.5">Date &amp; Shift</th>
                            <th className="px-4 py-2.5">Amount</th>
                            <th className="px-4 py-2.5">Status</th>
                            <th className="px-4 py-2.5 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredBookings.map((b) => (
                            <tr key={b.id} className="hover:bg-slate-50">
                              <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">
                                #{b.booking_code}
                              </td>
                              <td className="px-4 py-3">
                                {isOwnerOrAdmin ? (
                                  <>
                                    <p className="font-semibold text-slate-900">
                                      {b.client_name || "Client"}
                                    </p>
                                    <p className="text-xs text-slate-500">
                                      {b.venue_name}
                                    </p>
                                  </>
                                ) : (
                                  <>
                                    <p className="font-semibold text-slate-900">
                                      {b.venue_name}
                                    </p>
                                    <p className="text-xs text-slate-500">
                                      {b.event_type} ({b.guest_count} pax)
                                    </p>
                                  </>
                                )}
                              </td>
                              <td className="px-4 py-3 text-xs">
                                <p className="font-semibold text-slate-900">
                                  {b.event_date_str}
                                </p>
                                <p className="text-slate-500 capitalize">
                                  {b.shift} shift
                                </p>
                              </td>
                              <td className="px-4 py-3 text-xs">
                                <p className="font-semibold text-slate-900">
                                  {formatNpr(b.total_amount_npr)}
                                </p>
                                <p className="text-slate-500">
                                  Adv: {formatNpr(b.advance_amount_npr)}
                                </p>
                              </td>
                              <td className="px-4 py-3">
                                <span
                                  className={`inline-block rounded border px-2 py-0.5 text-xs font-semibold capitalize ${
                                    STATUS_BADGE[b.status] ||
                                    "bg-slate-100 text-slate-700"
                                  }`}
                                >
                                  {b.status}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-right">
                                <div className="flex justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setSelectedReceipt(b)}
                                    className="cursor-pointer rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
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
                                        className="cursor-pointer rounded bg-emerald-600 px-2 py-1 text-xs font-medium text-white hover:bg-emerald-700"
                                      >
                                        Approve
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleOwnerDecision(b.id, "rejected")
                                        }
                                        className="cursor-pointer rounded border border-red-200 bg-red-50 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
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
                                        onClick={() =>
                                          handleCancelBooking(b.id)
                                        }
                                        className="cursor-pointer rounded border border-slate-300 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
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
              </div>

              {/* Right Column Analytics (Figma Frame 3: Categories & Locations) */}
              {activeTab === "overview" && (
                <div className="space-y-5 lg:col-span-4">
                  <Card>
                    <h3 className="text-sm font-bold text-slate-900">
                      Venues by Category
                    </h3>
                    <div className="mt-3 space-y-3 text-xs">
                      {Object.entries(styleCounts).map(([style, count]) => {
                        const pct = venues.length
                          ? Math.round((count / venues.length) * 100)
                          : 0;
                        return (
                          <div key={style}>
                            <div className="flex justify-between font-medium text-slate-700">
                              <span>{style}</span>
                              <span>{pct}%</span>
                            </div>
                            <div className="mt-1 h-1.5 w-full rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full bg-brand-600"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </Card>

                  <Card>
                    <h3 className="text-sm font-bold text-slate-900">
                      Venues by City
                    </h3>
                    <div className="mt-3 space-y-3 text-xs">
                      {Object.entries(cityCounts).map(([city, count]) => {
                        const pct = venues.length
                          ? Math.round((count / venues.length) * 100)
                          : 0;
                        return (
                          <div key={city}>
                            <div className="flex justify-between font-medium text-slate-700">
                              <span>{city}</span>
                              <span>
                                {count} ({pct}%)
                              </span>
                            </div>
                            <div className="mt-1 h-1.5 w-full rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full bg-slate-700"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </Card>
                </div>
              )}
            </div>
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
