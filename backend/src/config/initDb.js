import bcrypt from "bcryptjs";
import { ensureDatabase, testConnection } from "./db.js";
import {
  createUsersTable,
  findByEmail,
  createUser,
} from "../models/userModel.js";
import {
  createVenuesTable,
  countVenues,
  insertVenue,
} from "../models/venueModel.js";
import { createBookingsTable } from "../models/bookingModel.js";
import { seedVenues } from "../data/venueData.js";

async function seedInitialData() {
  let owner = await findByEmail("owner@sajilobihe.com");
  if (!owner) {
    const passwordHash = await bcrypt.hash("Owner@1234", 10);
    owner = await createUser({
      name: "Birendra K. (Venue Host)",
      email: "owner@sajilobihe.com",
      phone: "+977 9841229900",
      passwordHash,
      role: "owner",
      termsAccepted: true,
    });
  }

  const demoClient = await findByEmail("pooja@sajilobihe.com");
  if (!demoClient) {
    const passwordHash = await bcrypt.hash("Client@1234", 10);
    await createUser({
      name: "Pooja Shrestha",
      email: "pooja@sajilobihe.com",
      phone: "+977 9841893210",
      passwordHash,
      role: "client",
      termsAccepted: true,
    });
  }

  const totalVenues = await countVenues();
  if (totalVenues === 0) {
    for (const venue of seedVenues) {
      await insertVenue({ ...venue, ownerId: owner.id });
    }
    console.log(`Seeded ${seedVenues.length} wedding venues`);
  }
}

export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await createVenuesTable();
  await createBookingsTable();
  await seedInitialData();
}
