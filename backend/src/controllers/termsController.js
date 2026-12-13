const TERMS_DATA = {
  version: "1.2",
  effectiveDate: "2026-01-01",
  platform: "Sajilobihe — Wedding Event & Venue Management System",
  jurisdiction: "Kathmandu, Nepal",
  supportPhone: "+977 1 4410982",
  highlights: [
    {
      label: "Advance Escrow Lock",
      value: "20% Deposit",
      detail: "Remaining 80% due 7 days prior to event",
    },
    {
      label: "Tax & Tariff Clarity",
      value: "13% Govt. VAT",
      detail: "Itemized Base Hall, Catering & Mandap Decor",
    },
    {
      label: "Double-Booking Guard",
      value: "Real-Time Lock",
      detail: "Separate Day & Evening Vivaha shifts",
    },
    {
      label: "Pending Cancellations",
      value: "100% Free",
      detail: "Cancel anytime before Venue Owner approval",
    },
  ],
  refundSchedule: [
    {
      window: "While Status is Pending (Before Owner Approval)",
      refund: "100% Free Cancellation",
      note: "Instant cancellation from your Client Dashboard",
    },
    {
      window: "30+ Days Before Event Date",
      refund: "80% of Advance Deposit",
      note: "Or 1 free Muhurat date reschedule subject to availability",
    },
    {
      window: "15 – 29 Days Before Event Date",
      refund: "50% of Advance Deposit",
      note: "Covers venue calendar hold & catering allocation",
    },
    {
      window: "14 Days or Less Before Event Date",
      refund: "Non-Refundable Advance",
      note: "100% refunded if cancelled by Venue Owner",
    },
  ],
  sections: [
    {
      id: "acceptance",
      title: "1. Acceptance of Terms & Account Eligibility",
      body: "By registering or reserving a wedding banquet or palace hall through Sajilobihe, you confirm that you are at least 18 years of age and legally capable of entering into binding agreements under the laws of Nepal. Accepting these Terms and Conditions during registration is mandatory and recorded with a timestamp on your account profile.",
    },
    {
      id: "roles",
      title: "2. Role-Based Accounts (Client, Venue Owner & Admin)",
      body: "Sajilobihe enforces strict Role-Based Access Control (RBAC). Clients may browse verified venues, inspect real-time Muhurat availability, request bookings, and submit post-event reviews. Venue Owners are responsible for maintaining accurate hall capacities, per-plate catering rates, media galleries, and timely approval or rejection of incoming reservation requests. System Administrators oversee platform security, verification, and audit compliance.",
    },
    {
      id: "listings",
      title: "3. Physical Verification & Venue Listings",
      body: "Partner venues across Kathmandu, Lalitpur, Pokhara, and Bhaktapur undergo listing verification for capacity limits, parking facilities, bridal suites, and catering options. Venue Owners must not advertise misleading photos, hidden levies, or unavailable amenities.",
    },
    {
      id: "pricing",
      title: "4. Transparent NPR Tariff, Catering & 13% Government VAT",
      body: "All venue prices on Sajilobihe are quoted in Nepalese Rupees (NPR). Every reservation generates an itemized Tariff & Tax Statement covering Base Hall Rental, Per-Plate Catering Charges (based on confirmed guest count), Optional Mandap & Stage Decor packages, complimentary Generator/Audio crew (where specified), and mandatory 13% Government VAT.",
    },
    {
      id: "escrow",
      title: "5. Muhurat Slot Lock, 20% Advance Escrow & Payment Rails",
      body: "Each calendar date is divided into Day/Morning and Evening Vivaha shifts. Submitting a reservation places a temporary hold requiring a 20% advance escrow commitment via supported Nepali payment rails (connectIPS, eSewa, Khalti, Fonepay QR, or Bank Swift). Once approved by the Venue Owner, the remaining 80% balance is payable directly as scheduled, at least 7 days prior to the event.",
    },
    {
      id: "double-booking",
      title: "6. Double-Booking Prevention & Slot Conflict Policy",
      body: "To eliminate traditional ledger double-bookings during peak Mangsir and Baisakh wedding seasons, Sajilobihe automatically blocks overlapping booking requests for any venue date and shift that is already Pending or Approved. If a conflict or schedule adjustment arises, the Venue Owner must propose an alternative shift or hall before rejecting a request.",
    },
    {
      id: "cancellation",
      title: "7. Cancellations, Rescheduling & Refund Schedule",
      body: "Clients may cancel Pending reservations directly from the Sajilobihe Dashboard at zero fee. Confirmed bookings follow the tiered refund schedule displayed on this page. If a Venue Owner cancels an approved reservation due to unforeseen circumstances, the Client receives a 100% refund of all advance amounts paid plus priority assistance relocating to an equivalent partner venue.",
    },
    {
      id: "conduct",
      title: "8. Guest Limits, Event Conduct & Local Regulations",
      body: "Clients must ensure guest attendance stays within the venue's stated maximum capacity and comply with local municipal curfews regarding loudspeakers, Barat processions, and lakeside/outdoor fireworks. Any willful structural damage to mandap installations or heritage property is the responsibility of the booking Client.",
    },
    {
      id: "privacy",
      title: "9. Security, Cookies & Data Privacy",
      body: "Sajilobihe secures user credentials using bcrypt password hashing and manages authenticated sessions via HTTP-only JWT cookies. Client names, phone numbers, and event notes are shared solely with the selected Venue Owner for event liaison and are never sold to third-party marketers.",
    },
    {
      id: "liability",
      title: "10. Limitation of Liability & Governing Law",
      body: "Sajilobihe acts as a digital booking, scheduling, and escrow coordination platform connecting Clients with independent Venue Owners. While Sajilobihe verifies listings and prevents double-bookings, on-site food quality and physical event execution remain the obligation of the contracted Venue Owner. Disputes may be escalated to our Kathmandu Liaison Desk (+977 1 4410982) and are governed by the laws of Nepal.",
    },
  ],
};

export function getTerms(req, res) {
  res.json(TERMS_DATA);
}
