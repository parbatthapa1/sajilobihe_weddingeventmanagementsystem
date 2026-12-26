import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import CalendarView from "../components/dashboard/CalendarView";
import VendorServicesPanel from "../components/dashboard/VendorServicesPanel";
import WeddingPlansPanel from "../components/dashboard/WeddingPlansPanel";
import ReceiptModal from "../components/dashboard/ReceiptModal";
import VenueFormModal from "../components/dashboard/VenueFormModal";
import BookingEditModal from "../components/dashboard/BookingEditModal";
import AdminUserModal from "../components/dashboard/AdminUserModal";
import {
  BookingVenuesPanel,
  CategoriesPanel,
  LocationsPanel,
  ReportsPanel,
} from "../components/dashboard/DashboardModules";
import BookingModal from "../components/landing/BookingModal";
import { useAuth } from "../context/useAuth";
import { apiRequest, formatNpr } from "../utils/api";

const STATUS_BADGE = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
  cancelled: "bg-slate-100 text-slate-700 border-slate-200",
};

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
  const [venueCityFilter, setVenueCityFilter] = useState("All");
  const [venueStyleFilter, setVenueStyleFilter] = useState("All");
  const [venueViewMode, setVenueViewMode] = useState("table");
  const [venueModal, setVenueModal] = useState({ open: false, venue: null });
  const [bookingEditModal, setBookingEditModal] = useState(null);
  const [adminUserModal, setAdminUserModal] = useState({
    open: false,
    user: null,
  });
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

  const navItems = [
    { id: "overview", label: "Dashboard" },
    ...(user.role === "admin" ? [{ id: "rbac", label: "Users" }] : []),
    { id: "categories", label: "Categories" },
    { id: "inventories", label: "Venues" },
    { id: "vendors", label: "Photo & Makeup" },
    { id: "plans", label: "Dresses & Services" },
    { id: "locations", label: "Locations" },
    {
      id: "requests",
      label: isOwnerOrAdmin ? "Bookings" : "My Bookings",
    },
    ...(!isOwnerOrAdmin ? [{ id: "bookingVenues", label: "Quick Book Venue" }] : []),
    { id: "calendar", label: "Calendar & Slots" },
    { id: "reports", label: "Reports" },
  ];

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

  async function handleDeleteBooking(booking) {
    if (!window.confirm(`Delete booking #${booking.booking_code}?`)) {
      return;
    }
    setError("");
    setStatusMessage("");
    try {
      await apiRequest(`/api/bookings/${booking.id}`, { method: "DELETE" });
      setStatusMessage(`Booking #${booking.booking_code} deleted.`);
      await refreshDashboard();
    } catch (err) {
      setError(err.message || "Could not delete booking");
    }
  }

  async function handleDeleteAdminUser(targetUser) {
    if (!window.confirm(`Delete user "${targetUser.name}"?`)) {
      return;
    }
    setError("");
    setStatusMessage("");
    try {
      await apiRequest(`/api/admin/users/${targetUser.id}`, {
        method: "DELETE",
      });
      setStatusMessage(`User "${targetUser.name}" deleted.`);
      setAdminUsers((prev) => prev.filter((u) => u.id !== targetUser.id));
    } catch (err) {
      setError(err.message || "Could not delete user");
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
    if (venueCityFilter !== "All" && v.city !== venueCityFilter) return false;
    if (venueStyleFilter !== "All" && v.style !== venueStyleFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const hay = `${v.name} ${v.city} ${v.address} ${v.style}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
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

  const cityCounts = venues.reduce((acc, v) => {
    acc[v.city] = (acc[v.city] || 0) + 1;
    return acc;
  }, {});
  const styleCounts = venues.reduce((acc, v) => {
    acc[v.style] = (acc[v.style] || 0) + 1;
    return acc;
  }, {});

  const upcomingEvents = bookings
    .filter((b) => b.status === "approved" || b.status === "pending")
    .slice(0, 3);

  const initials = (user.name || "SB")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const headerTitle = {
    overview: `Welcome back, ${user.name}`,
    rbac: "User Management",
    categories: "Venue Categories",
    inventories: "Venue Management",
    locations: "Locations",
    requests: isOwnerOrAdmin ? "Bookings Management" : "My Bookings",
    bookingVenues: "Booking Venues",
    calendar: "Master Schedule Calendar",
    vendors: "Photographers & Makeup Artists",
    plans: "Dresses, Services & Wedding Plans",
    reports: "Reports & Analytics",
    settings: "Profile & RBAC Access",
  }[activeTab];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F4EFE6]">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col lg:flex-row">
        {/* Left Sidebar (Matching Figma 8-Item Navigation + System) */}
        <aside className="flex w-full flex-col justify-between border-b border-slate-200 bg-white p-4 lg:min-h-[calc(100vh-4rem)] lg:w-60 lg:shrink-0 lg:border-r lg:border-b-0">
          <div>
            <div className="border-b border-slate-100 pb-3">
              <p className="text-base font-bold text-slate-900">Sajilobihe</p>
              <p className="text-xs font-medium text-brand-600 capitalize">
                {user.role} Portal
              </p>
            </div>

            <p className="mt-4 px-2 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
              Navigation
            </p>

            <nav className="mt-2 flex flex-wrap gap-1 lg:flex-col">
              {navItems.map((tab) => {
                const active = activeTab === tab.id;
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
                    {tab.label}
                  </button>
                );
              })}
            </nav>

            <p className="mt-5 hidden px-2 text-[10px] font-semibold tracking-wider text-slate-400 uppercase lg:block">
              System
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1 lg:flex-col">
              <button
                type="button"
                onClick={() => setActiveTab("settings")}
                className={`cursor-pointer rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                  activeTab === "settings"
                    ? "bg-brand-600 text-white"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                Profile
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="cursor-pointer rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
              >
                Logout
              </button>
            </div>
          </div>

          <div className="mt-6 hidden rounded-lg border border-slate-200 bg-slate-50 p-3 lg:block">
            <div className="flex items-center gap-2.5">
              {user.profile_picture ? (
                <img
                  src={user.profile_picture}
                  alt={user.name}
                  className="h-9 w-9 shrink-0 rounded-full border border-slate-200 object-cover"
                />
              ) : (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
                  {initials}
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-slate-900">
                  {user.name}
                </p>
                <p className="truncate text-[11px] text-slate-500 capitalize">
                  {user.role}
                </p>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Link
                to="/profile"
                className="flex h-8 min-w-0 items-center justify-center rounded-[6px] border border-[#DDD4C5] bg-white px-2 text-xs font-medium text-[#18181B] transition-colors hover:border-[#18181B] hover:bg-[#EAE2D4]"
              >
                My Profile
              </Link>
              <Link
                to="/venues"
                className="flex h-8 min-w-0 items-center justify-center rounded-[6px] border border-[#DDD4C5] bg-white px-2 text-xs font-medium text-[#18181B] transition-colors hover:border-[#18181B] hover:bg-[#EAE2D4]"
              >
                Venues
              </Link>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex-1 p-5 sm:p-6">
          {/* Top Utility Search Bar */}
          <div className="mb-5 flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 sm:flex-row sm:items-center">
            <input
              type="search"
              placeholder="Search venues, bookings, or users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="min-h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-brand-600 focus:bg-white sm:max-w-sm"
            />
            <div className="flex items-center justify-between gap-3 text-xs text-slate-600 sm:justify-end">
              <span className="font-medium text-slate-600 capitalize">
                Role: {user.role}
              </span>
              <span className="font-medium text-slate-700">{user.name}</span>
            </div>
          </div>

          {/* Page Header */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase">
                Sajilobihe Operations
              </p>
              <h1 className="mt-0.5 text-2xl font-bold text-slate-900">
                {headerTitle}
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

          {/* 5-Card KPI Row (Matching Figma Frame 2 Admin Dashboard) */}
          {activeTab === "overview" && metrics && (
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <Card className="p-4">
                <p className="text-xs font-medium text-slate-500">
                  {user.role === "admin" ? "Total Users" : "Active Account"}
                </p>
                <p className="mt-1.5 text-2xl font-bold text-slate-900">
                  {user.role === "admin" ? adminUsers.length || 1 : 1}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">Verified RBAC</p>
              </Card>

              <Card className="p-4">
                <p className="text-xs font-medium text-slate-500">
                  Total Venues
                </p>
                <p className="mt-1.5 text-2xl font-bold text-slate-900">
                  {venues.length}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">Active spaces</p>
              </Card>

              <Card className="p-4">
                <p className="text-xs font-medium text-slate-500">
                  Total Bookings
                </p>
                <p className="mt-1.5 text-2xl font-bold text-slate-900">
                  {bookings.length}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  {approvedCount} confirmed
                </p>
              </Card>

              <Card className="p-4">
                <p className="text-xs font-medium text-slate-500">Regions</p>
                <p className="mt-1.5 text-2xl font-bold text-slate-900">
                  {Object.keys(cityCounts).length}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">Across Nepal</p>
              </Card>

              <Card className="p-4">
                <p className="text-xs font-medium text-slate-500">
                  {isOwnerOrAdmin ? "Revenue" : "Committed"}
                </p>
                <p className="mt-1.5 text-xl font-bold text-slate-900">
                  {formatNpr(
                    isOwnerOrAdmin
                      ? metrics.totalConfirmedRevenue
                      : metrics.totalCommitted,
                  )}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  {pendingCount} pending
                </p>
              </Card>
            </div>
          )}

          {/* New Figma Modules */}
          {activeTab === "categories" && (
            <CategoriesPanel
              venues={venues}
              onFilterByStyle={(style) => {
                setVenueStyleFilter(style);
                setActiveTab("inventories");
              }}
            />
          )}

          {activeTab === "locations" && (
            <LocationsPanel
              venues={venues}
              bookings={bookings}
              onFilterByCity={(city) => {
                setVenueCityFilter(city);
                setActiveTab("inventories");
              }}
            />
          )}

          {activeTab === "bookingVenues" && (
            <BookingVenuesPanel
              bookings={bookings}
              venues={venues}
              onOpenBookingModal={(v) => setBookingModalVenue(v)}
            />
          )}

          {activeTab === "reports" && (
            <ReportsPanel
              bookings={bookings}
              onExportCsv={handleExportCsv}
            />
          )}

          {activeTab === "calendar" && (
            <div className="mt-5">
              <CalendarView
                venues={venues}
                canBook={!isOwnerOrAdmin}
                onBookVenue={(v) => setBookingModalVenue(v)}
              />
            </div>
          )}

          {activeTab === "vendors" && <VendorServicesPanel user={user} />}
          {activeTab === "plans" && <WeddingPlansPanel user={user} />}

          {/* Venue Management Tab (Figma Frame 7) */}
          {activeTab === "inventories" && (
            <div className="mt-5 space-y-4">
              {user.role === "owner" &&
                venues.filter(
                  (v) => v.owner_id === user.id || v.owner_id === null,
                ).length === 0 && (
                  <Alert type="info">
                    Your owner account currently owns 0 halls. Click{" "}
                    <strong>+ Add New Venue</strong> to list your own hall (with
                    Edit, Delete, and Booking Approval access), or log in with
                    seeded host <strong>owner@sajilobihe.com</strong> to manage
                    the 6 existing halls.
                  </Alert>
                )}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs">
                <div className="flex flex-wrap items-center gap-4">
                  <span>
                    Total Listings:{" "}
                    <strong className="text-slate-900">
                      {filteredVenues.length} Venues
                    </strong>
                  </span>
                  <span>
                    Gross Capacity:{" "}
                    <strong className="text-slate-900">
                      {grossCapacity.toLocaleString()} Pax
                    </strong>
                  </span>
                  {(venueCityFilter !== "All" ||
                    venueStyleFilter !== "All") && (
                    <button
                      type="button"
                      onClick={() => {
                        setVenueCityFilter("All");
                        setVenueStyleFilter("All");
                      }}
                      className="cursor-pointer font-semibold text-brand-600 underline"
                    >
                      Clear city/category filters
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Filter by city"
                    value={venueCityFilter}
                    onChange={(e) => setVenueCityFilter(e.target.value)}
                    className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium"
                  >
                    <option value="All">All Cities</option>
                    {Object.keys(cityCounts).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Filter by category"
                    value={venueStyleFilter}
                    onChange={(e) => setVenueStyleFilter(e.target.value)}
                    className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium"
                  >
                    <option value="All">All Categories</option>
                    {Object.keys(styleCounts).map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setVenueViewMode("table")}
                    className={`cursor-pointer rounded px-2.5 py-1 font-medium ${
                      venueViewMode === "table"
                        ? "bg-brand-600 text-white"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    Table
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
                    Grid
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
                          <th className="px-4 py-3">Venue &amp; Space</th>
                          <th className="px-4 py-3">Category</th>
                          <th className="px-4 py-3">Location</th>
                          <th className="px-4 py-3">Pricing (NPR)</th>
                          <th className="px-4 py-3">Capacity</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredVenues.map((v) => {
                          const canManageVenue =
                            user.role === "admin" ||
                            (user.role === "owner" &&
                              (v.owner_id === user.id || v.owner_id === null));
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
                              <td className="px-4 py-3 text-xs text-slate-700">
                                {v.style}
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
                                    {canManageVenue ? (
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
                                    ) : isOwnerOrAdmin ? (
                                      <Link
                                        to={`/venues/${v.id}`}
                                        className="rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                                      >
                                        View
                                      </Link>
                                    ) : (
                                      <Button
                                        type="button"
                                        className="min-h-8 px-2.5 text-xs"
                                        onClick={() => setBookingModalVenue(v)}
                                      >
                                        Book
                                      </Button>
                                    )}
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
                      (user.role === "owner" &&
                        (v.owner_id === user.id || v.owner_id === null));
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
                            {canManageVenue ? (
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
                            ) : isOwnerOrAdmin ? (
                              <Button
                                as={Link}
                                to={`/venues/${v.id}`}
                                variant="outline"
                                className="min-h-8 px-2.5 text-xs"
                              >
                                View
                              </Button>
                            ) : (
                              <Button
                                type="button"
                                className="min-h-8 px-2.5 text-xs"
                                onClick={() => setBookingModalVenue(v)}
                              >
                                Book
                              </Button>
                            )}
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* User Management Tab (Figma Frame 6 - Admin Only) */}
          {activeTab === "rbac" && user.role === "admin" && (
            <div className="mt-5 space-y-5">
              <Card className="overflow-hidden p-0">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Registered Users &amp; Permissions
                    </h2>
                    <p className="text-xs text-slate-500">
                      Create, update, assign roles, or delete user accounts.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                      Total Users: {filteredUsers.length}
                    </span>
                    <Button
                      type="button"
                      className="min-h-9 px-3 text-xs"
                      onClick={() =>
                        setAdminUserModal({ open: true, user: null })
                      }
                    >
                      + Add New User
                    </Button>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                        <th className="px-5 py-3">User ID</th>
                        <th className="px-4 py-3">User &amp; Avatar</th>
                        <th className="px-4 py-3">Terms Status</th>
                        <th className="px-4 py-3">Role</th>
                        <th className="px-5 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredUsers.map((u) => (
                        <tr key={u.id} className="hover:bg-slate-50">
                          <td className="px-5 py-3 font-mono text-xs text-slate-500">
                            USR-{String(u.id).padStart(3, "0")}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              {u.profile_picture ? (
                                <img
                                  src={u.profile_picture}
                                  alt={u.name}
                                  className="h-8 w-8 shrink-0 rounded-full border border-slate-200 object-cover"
                                />
                              ) : (
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-700">
                                  {(u.name || "U")[0]}
                                </span>
                              )}
                              <div>
                                <p className="font-semibold text-slate-900">
                                  {u.name}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {u.email}
                                </p>
                              </div>
                            </div>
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
                            <select
                              aria-label={`Change role for ${u.name}`}
                              value={u.role}
                              disabled={u.id === user.id}
                              onChange={(e) =>
                                handleRoleChange(u.id, e.target.value)
                              }
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 disabled:opacity-50"
                            >
                              <option value="client">Client</option>
                              <option value="owner">Owner</option>
                              <option value="admin">Admin</option>
                            </select>
                          </td>
                          <td className="px-5 py-3 text-right">
                            <div className="flex justify-end gap-1.5">
                              <Button
                                type="button"
                                variant="outline"
                                className="min-h-8 px-2.5 text-xs"
                                onClick={() =>
                                  setAdminUserModal({ open: true, user: u })
                                }
                              >
                                Edit
                              </Button>
                              {u.id !== user.id && (
                                <Button
                                  type="button"
                                  variant="outline"
                                  className="min-h-8 border-red-200 px-2.5 text-xs text-red-700 hover:bg-red-50"
                                  onClick={() => handleDeleteAdminUser(u)}
                                >
                                  Delete
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>

              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <h3 className="text-sm font-bold text-slate-900">
                    Role Distribution
                  </h3>
                  <div className="mt-3 space-y-2.5 text-xs">
                    {["client", "owner", "admin"].map((r) => {
                      const count = adminUsers.filter((u) => u.role === r).length;
                      const pct = adminUsers.length
                        ? Math.round((count / adminUsers.length) * 100)
                        : 0;
                      return (
                        <div key={r}>
                          <div className="flex justify-between font-medium text-slate-700 capitalize">
                            <span>{r}s</span>
                            <span>
                              {count} ({pct}%)
                            </span>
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
                    Security Governance
                  </h3>
                  <p className="mt-2 text-xs text-slate-600">
                    JWT HTTP-only cookies and bcrypt password hashing are
                    active across all authentication endpoints.
                  </p>
                  <div className="mt-3 flex justify-between text-xs font-semibold text-slate-700">
                    <span>Terms Acceptance Compliance</span>
                    <span>
                      {adminUsers.filter((u) => u.terms_accepted).length} /{" "}
                      {adminUsers.length}
                    </span>
                  </div>
                </Card>
              </div>
            </div>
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
                      management in Users.
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          )}

          {/* Overview & Bookings Workspace (Figma Frame 2) */}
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

                                  {b.status === "pending" &&
                                    (user.role === "admin" ||
                                      (user.role === "owner" &&
                                        (b.venue_owner_id === user.id ||
                                          b.venue_owner_id === null))) && (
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
                                    b.user_id === user.id &&
                                    b.status === "pending" && (
                                      <button
                                        type="button"
                                        onClick={() => setBookingEditModal(b)}
                                        className="cursor-pointer rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                                      >
                                        Edit
                                      </button>
                                    )}

                                  {!isOwnerOrAdmin &&
                                    b.user_id === user.id &&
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

                                  {(user.role === "admin" ||
                                    (b.user_id === user.id &&
                                      b.status !== "approved")) && (
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteBooking(b)}
                                      className="cursor-pointer rounded border border-red-200 bg-red-50 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
                                    >
                                      Delete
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

              {/* Right Column Upcoming Events */}
              {activeTab === "overview" && (
                <div className="space-y-5 lg:col-span-4">
                  <Card>
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-slate-900">
                        Upcoming Events
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab("calendar")}
                        className="cursor-pointer text-xs font-semibold text-brand-600 hover:underline"
                      >
                        Master Calendar
                      </button>
                    </div>
                    {upcomingEvents.length === 0 ? (
                      <p className="mt-3 text-xs text-slate-500">
                        No upcoming scheduled events.
                      </p>
                    ) : (
                      <div className="mt-3 space-y-2.5 text-xs">
                        {upcomingEvents.map((ev) => (
                          <div
                            key={ev.id}
                            className="rounded-lg border border-slate-100 bg-slate-50 p-2.5"
                          >
                            <p className="font-semibold text-slate-900">
                              {ev.venue_name}
                            </p>
                            <p className="text-slate-500">
                              {ev.event_date_str} ({ev.shift}) | {ev.guest_count}{" "}
                              Pax
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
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

      {bookingEditModal && (
        <BookingEditModal
          booking={bookingEditModal}
          onClose={() => setBookingEditModal(null)}
          onSaved={(data) => {
            setBookingEditModal(null);
            setStatusMessage(data.message || "Booking updated.");
            refreshDashboard();
          }}
        />
      )}

      {adminUserModal.open && (
        <AdminUserModal
          initialUser={adminUserModal.user}
          onClose={() => setAdminUserModal({ open: false, user: null })}
          onSaved={(data) => {
            setAdminUserModal({ open: false, user: null });
            setStatusMessage(data.message || "User saved.");
            apiRequest("/api/admin/users")
              .then((res) => setAdminUsers(res.users || []))
              .catch(() => {});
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
