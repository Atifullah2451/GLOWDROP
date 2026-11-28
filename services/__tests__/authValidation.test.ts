import { isValidContactNumber, validateSignupFields } from "../authValidation";

const validFields = {
  fullName: "Glowdrop User",
  email: "user@example.com",
  contactNumber: "+1 (555) 123-4567",
  password: "StrongPass1",
  confirmPassword: "StrongPass1",
};

describe("signup validation", () => {
  it("accepts valid details and formatted contact numbers", () => {
    expect(validateSignupFields(validFields)).toBeNull();
    expect(isValidContactNumber(validFields.contactNumber)).toBe(true);
  });

  it.each([
    [{ ...validFields, fullName: " " }, "Enter your full name."],
    [{ ...validFields, email: "not-an-email" }, "Enter a valid email address."],
    [{ ...validFields, contactNumber: "123-45" }, "Enter a valid contact number with 7 to 15 digits."],
    [{ ...validFields, password: "password" }, "Password must be at least 8 characters and include uppercase, lowercase, and a number."],
    [{ ...validFields, confirmPassword: "" }, "Confirm your password."],
    [{ ...validFields, confirmPassword: "DifferentPass2" }, "The password and confirmation do not match."],
  ])("rejects invalid signup fields", (fields, expected) => {
    expect(validateSignupFields(fields)).toBe(expected);
  });
});
