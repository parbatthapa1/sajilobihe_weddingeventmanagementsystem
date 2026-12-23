const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d\s()-]{7,20}$/;

export function validateRegister(body) {
  const { name, email, password, confirmPassword, phone, role, acceptedTerms } =
    body ?? {};

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return "Name, email and password are required";
  }

  if (name.trim().length < 2 || name.trim().length > 100) {
    return "Name must be between 2 and 100 characters";
  }

  if (!EMAIL_REGEX.test(email.trim())) {
    return "Email is not valid";
  }

  if (phone && typeof phone === "string" && phone.trim().length > 0) {
    if (!PHONE_REGEX.test(phone.trim())) {
      return "Enter a valid phone number";
    }
  }

  if (role !== undefined && !["client", "owner"].includes(role)) {
    return "Role must be either client or owner";
  }

  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }

  if (password.length > 72) {
    return "Password must be at most 72 characters";
  }

  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
    return "Password must include uppercase, lowercase, and a number";
  }

  if (confirmPassword !== undefined && confirmPassword !== password) {
    return "Passwords do not match";
  }

  const accepted = acceptedTerms === true || acceptedTerms === "true";
  if (!accepted) {
    return "You must agree to the Terms and Conditions";
  }

  return null;
}

export function validateLogin(body) {
  const { email, password } = body ?? {};
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return "Email and password are required";
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    return "Email is not valid";
  }
  return null;
}

export function validateBooking(body) {
  const { venueId, eventType, eventDate, shift, guestCount } = body ?? {};
  if (!venueId || Number.isNaN(Number(venueId))) {
    return "A valid venue is required";
  }
  if (typeof eventType !== "string" || eventType.trim().length < 2) {
    return "Event type is required";
  }
  if (typeof eventDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) {
    return "A valid event date (YYYY-MM-DD) is required";
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const parsedDate = new Date(`${eventDate}T00:00:00`);
  if (Number.isNaN(parsedDate.getTime()) || parsedDate < today) {
    return "Event date must be today or a future date";
  }
  if (!["day", "evening"].includes(shift)) {
    return "Shift must be day or evening";
  }
  const guests = Number(guestCount);
  if (!Number.isInteger(guests) || guests < 20 || guests > 5000) {
    return "Guest count must be between 20 and 5000";
  }
  return null;
}

export function validateVenue(body) {
  const {
    name,
    city,
    address,
    style,
    description,
    capacityMin,
    capacityMax,
    basePriceNpr,
    pricePerPlateNpr,
  } = body ?? {};

  if (typeof name !== "string" || name.trim().length < 3) {
    return "Venue name must be at least 3 characters";
  }
  if (typeof city !== "string" || city.trim().length < 2) {
    return "City / district is required";
  }
  if (typeof address !== "string" || address.trim().length < 3) {
    return "Address is required";
  }
  if (typeof style !== "string" || style.trim().length < 2) {
    return "Venue style is required";
  }
  if (typeof description !== "string" || description.trim().length < 10) {
    return "Description must be at least 10 characters";
  }

  const minCap = Number(capacityMin);
  const maxCap = Number(capacityMax);
  if (!Number.isInteger(minCap) || !Number.isInteger(maxCap) || minCap < 10 || maxCap < minCap) {
    return "Capacity range is invalid";
  }

  const basePrice = Number(basePriceNpr);
  const platePrice = Number(pricePerPlateNpr);
  if (!Number.isFinite(basePrice) || basePrice <= 0 || !Number.isFinite(platePrice) || platePrice <= 0) {
    return "Base price and price per plate must be positive numbers";
  }

  return null;
}
