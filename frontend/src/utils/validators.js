const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d\s()-]{7,20}$/;

export function validateLogin({ email, password }) {
  const errors = {};
  if (!email || !email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (!password) {
    errors.password = "Password is required";
  } else if (password.length < 6) {
    errors.password = "Password must be at least 6 characters";
  }
  return errors;
}

export function getPasswordStrength(password = "") {
  return {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
  };
}

export function validateRegister({
  name,
  email,
  phone,
  password,
  confirmPassword,
  acceptedTerms,
  profilePictureFile,
}) {
  const errors = {};
  const trimmedName = (name || "").trim();
  if (trimmedName.length < 2 || trimmedName.length > 100) {
    errors.name = "Name must be between 2 and 100 characters";
  }
  if (!email || !email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (phone && phone.trim().length > 0 && !PHONE_REGEX.test(phone.trim())) {
    errors.phone = "Enter a valid phone number (7-20 digits)";
  }
  if (!profilePictureFile) {
    errors.profilePicture = "Profile picture is mandatory for user accounts";
  }
  if (!password || password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  } else if (password.length > 72) {
    errors.password = "Password must be at most 72 characters";
  } else if (
    !/[A-Z]/.test(password) ||
    !/[a-z]/.test(password) ||
    !/[0-9]/.test(password)
  ) {
    errors.password =
      "Password must include at least 1 uppercase letter, 1 lowercase letter, and 1 number";
  }
  if (confirmPassword !== password) {
    errors.confirmPassword = "Passwords do not match";
  }
  if (!acceptedTerms) {
    errors.acceptedTerms = "You must agree to the Terms and Conditions";
  }
  return errors;
}
