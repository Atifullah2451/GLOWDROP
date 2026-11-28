export type SignupFields = {
  fullName: string;
  email: string;
  contactNumber: string;
  password: string;
  confirmPassword: string;
};

export function isValidContactNumber(value: string) {
  const normalized = value.trim();
  const digits = normalized.replace(/\D/g, "").length;
  return /^\+?[0-9\s().-]+$/.test(normalized) && digits >= 7 && digits <= 15;
}

export function validateSignupFields(fields: SignupFields): string | null {
  const fullName = fields.fullName.trim();
  const email = fields.email.trim();
  const contactNumber = fields.contactNumber.trim();

  if (!fullName) return "Enter your full name.";
  if (fullName.length > 100) return "Full name must be 100 characters or fewer.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "Enter a valid email address.";
  }
  if (!isValidContactNumber(contactNumber)) {
    return "Enter a valid contact number with 7 to 15 digits.";
  }
  if (
    fields.password.length < 8 ||
    !/[a-z]/.test(fields.password) ||
    !/[A-Z]/.test(fields.password) ||
    !/[0-9]/.test(fields.password)
  ) {
    return "Password must be at least 8 characters and include uppercase, lowercase, and a number.";
  }
  if (!fields.confirmPassword) return "Confirm your password.";
  if (fields.password !== fields.confirmPassword) {
    return "The password and confirmation do not match.";
  }
  return null;
}
