import bcrypt from "bcryptjs";
import pool from "./db.js";
import { ensureDatabase, testConnection } from "./db.js";
import {
  createUsersTable,
  findByEmail,
  createUser,
} from "../models/userModel.js";
import {
  createVenuesTable,
  countVenues,
  findAllVenues,
  insertVenue,
} from "../models/venueModel.js";
import {
  countBookings,
  createBooking,
  createBookingsTable,
} from "../models/bookingModel.js";
import {
  countReviews,
  createReviewsTable,
  insertReview,
} from "../models/reviewModel.js";
import { seedVenues } from "../data/venueData.js";
import {
  countVendors,
  createVendorTables,
  insertVendor,
} from "../models/vendorModel.js";
import { seedVendors } from "../data/vendorData.js";
import {
  countDresses,
  countExtraServices,
  countPackages,
  createWeddingExtrasTables,
  insertDress,
  insertExtraService,
  insertPackage,
} from "../models/weddingExtrasModel.js";
import {
  SEED_DRESSES,
  SEED_PACKAGES,
  SEED_SERVICES,
} from "../data/weddingExtrasData.js";

function futureDateStr(daysAhead) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().split("T")[0];
}

async function seedInitialData() {
  let admin = await findByEmail("admin@sajilobihe.com");
  if (!admin) {
    const passwordHash = await bcrypt.hash("Admin@1234", 10);
    admin = await createUser({
      name: "System Administrator",
      email: "admin@sajilobihe.com",
      phone: "+977 1 4410982",
      passwordHash,
      role: "admin",
      termsAccepted: true,
    });
  }

  let owner = await findByEmail("owner@sajilobihe.com");
  if (!owner) {
    const passwordHash = await bcrypt.hash("Owner@1234", 10);
    owner = await createUser({
      name: "Birendra K.",
      email: "owner@sajilobihe.com",
      phone: "+977 9841229900",
      passwordHash,
      role: "owner",
      profilePicture: "",
      termsAccepted: true,
    });
  }

  let owner2 = await findByEmail("owner2@sajilobihe.com");
  if (!owner2) {
    const passwordHash = await bcrypt.hash("Owner@1234", 10);
    owner2 = await createUser({
      name: "Sita Gurung (Pokhara Host)",
      email: "owner2@sajilobihe.com",
      phone: "+977 9856011223",
      passwordHash,
      role: "owner",
      profilePicture: "",
      termsAccepted: true,
    });
  }

  let demoClient = await findByEmail("pooja@sajilobihe.com");
  if (!demoClient) {
    const passwordHash = await bcrypt.hash("Client@1234", 10);
    demoClient = await createUser({
      name: "Pooja Shrestha",
      email: "pooja@sajilobihe.com",
      phone: "+977 9841893210",
      passwordHash,
      role: "client",
      profilePicture: "",
      termsAccepted: true,
    });
  }

  await pool.query(
    `UPDATE users SET profile_picture = ''
     WHERE profile_picture LIKE '/images/avatar-%'`,
  );

  const RENAMED_VENUES = [
    ["Imperial Banquet & Convention", seedVenues[0]],
    ["Annapurna Royal Palace", seedVenues[1]],
    ["Heritage Durbar Banquet", seedVenues[2]],
    ["Yak & Yeti Grand Banquet", seedVenues[3]],
    ["Gokarna Forest Heritage Lawn", seedVenues[4]],
    ["Bhaktapur Royal Courtyard", seedVenues[5]],
  ];

  const totalVenues = await countVenues();
  if (totalVenues === 0) {
    for (const venue of seedVenues) {
      await insertVenue({ ...venue, ownerId: null });
    }
    console.log(`Seeded ${seedVenues.length} wedding venues`);
  } else {
    for (const [oldName, next] of RENAMED_VENUES) {
      await pool.query(
        `UPDATE venues
         SET name = $1, address = $2, description = $3, catering_style = $4, highlights = $5
         WHERE name = $6`,
        [
          next.name,
          next.address,
          next.description,
          next.cateringStyle,
          next.highlights,
          oldName,
        ],
      );
    }
    const seedNames = seedVenues.map((v) => v.name);
    await pool.query(
      "UPDATE venues SET owner_id = NULL WHERE name = ANY($1::text[]) AND owner_id = $2",
      [seedNames, owner.id],
    );
  }

  const totalBookings = await countBookings();
  if (totalBookings === 0) {
    const allVenues = await findAllVenues();
    const swarnim = allVenues.find((v) => v.name.includes("Swarnim")) || allVenues[0];
    const kalashika = allVenues.find((v) => v.name.includes("Kalashika")) || allVenues[1] || allVenues[0];
    const chandrakala = allVenues.find((v) => v.name.includes("Chandrakala")) || allVenues[2] || allVenues[0];

    const samples = [
      {
        bookingCode: "SB-8921",
        venue: swarnim,
        eventType: "Wedding & Reception",
        eventDate: futureDateStr(45),
        shift: "evening",
        guestCount: 900,
        status: "approved",
        notes: "Swarnim Crystal Ballroom + Newari & Mughlai Feast",
      },
      {
        bookingCode: "SB-8924",
        venue: kalashika,
        eventType: "Vivaha Mandap Ceremony",
        eventDate: futureDateStr(52),
        shift: "day",
        guestCount: 650,
        status: "pending",
        notes: "Carved Wood Mandap & Samay Baji morning welcome",
      },
      {
        bookingCode: "SB-8930",
        venue: chandrakala,
        eventType: "Mehendi & Sangeet",
        eventDate: futureDateStr(60),
        shift: "evening",
        guestCount: 700,
        status: "approved",
        notes: "Lakeside lawn lighting & 4 luxury guest pavilions",
      },
    ];

    for (const s of samples) {
      if (!s.venue) continue;
      const base = Number(s.venue.base_price_npr);
      const catering = s.guestCount * Number(s.venue.price_per_plate_npr);
      const decor = 65000;
      const subtotal = base + catering + decor;
      const vat = Math.round(subtotal * 0.13);
      const total = subtotal + vat;
      const advance = Math.round(total * 0.2);

      await createBooking({
        bookingCode: s.bookingCode,
        venueId: s.venue.id,
        userId: demoClient.id,
        eventType: s.eventType,
        eventDate: s.eventDate,
        shift: s.shift,
        guestCount: s.guestCount,
        includeCatering: true,
        includeDecor: true,
        baseAmountNpr: base,
        cateringAmountNpr: catering,
        decorAmountNpr: decor,
        vatAmountNpr: vat,
        totalAmountNpr: total,
        advanceAmountNpr: advance,
        status: s.status,
        notes: s.notes,
      });
    }
    console.log("Seeded initial wedding bookings");
  }

  const totalReviews = await countReviews();
  if (totalReviews === 0) {
    const allVenues = await findAllVenues();
    const v1 = allVenues[0];
    const v2 = allVenues[1] || allVenues[0];
    const v3 = allVenues[2] || allVenues[0];

    if (v1) {
      await insertReview({
        venueId: v1.id,
        userId: demoClient.id,
        rating: 5,
        title: "Smooth Mandap & Reception Management",
        comment:
          "The hall accommodated 900 guests comfortably and the catering team served every table on time.",
        photoUrl:
          "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80",
      });
    }
    if (v2) {
      await insertReview({
        venueId: v2.id,
        userId: demoClient.id,
        rating: 5,
        title: "Scenic Lakeside Sangeet Setup",
        comment:
          "Evening lighting along the lawn and parking organization made the event effortless for our guests.",
        photoUrl:
          "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=80",
      });
    }
    if (v3) {
      await insertReview({
        venueId: v3.id,
        userId: owner.id,
        rating: 4,
        title: "Authentic Newari Courtyard Experience",
        comment:
          "Traditional carved woodwork and clear NPR pricing without last-minute surprises.",
        photoUrl:
          "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80",
      });
    }
  } else {
    const svgToReal = [
      [
        "/images/gallery-mandap.svg",
        "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80",
      ],
      [
        "/images/gallery-lawn.svg",
        "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=80",
      ],
      [
        "/images/gallery-banquet.svg",
        "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80",
      ],
    ];
    for (const [oldSvg, realPhoto] of svgToReal) {
      await pool.query(
        "UPDATE reviews SET photo_url = $1 WHERE photo_url = $2",
        [realPhoto, oldSvg],
      );
    }
  }

  const totalVendors = await countVendors();
  if (totalVendors === 0) {
    for (const vendor of seedVendors) {
      await insertVendor(vendor);
    }
    console.log(
      `Seeded ${seedVendors.length} wedding photographers & makeup artists`,
    );
  }

  if ((await countPackages()) === 0) {
    for (const pkg of SEED_PACKAGES) {
      await insertPackage(pkg);
    }
    console.log(`Seeded ${SEED_PACKAGES.length} wedding packages`);
  }

  if ((await countDresses()) === 0) {
    for (const dress of SEED_DRESSES) {
      await insertDress(dress);
    }
    console.log(`Seeded ${SEED_DRESSES.length} wedding dress rentals`);
  }

  if ((await countExtraServices()) === 0) {
    for (const svc of SEED_SERVICES) {
      await insertExtraService(svc);
    }
    console.log(`Seeded ${SEED_SERVICES.length} wedding service providers`);
  }
}

export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await createVenuesTable();
  await createBookingsTable();
  await createReviewsTable();
  await createVendorTables();
  await createWeddingExtrasTables();
  await seedInitialData();
}
