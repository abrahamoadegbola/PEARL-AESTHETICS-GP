import { getCountries, getCountryCallingCode, parsePhoneNumberFromString } from "libphonenumber-js";

// Phone numbers are stored in international (E.164) form, e.g.
// "+971501234567", so the clinic can call or WhatsApp any patient with one
// tap, whatever country they're from. Validation uses libphonenumber-js
// (Google's phone number rules), which knows each country's valid lengths
// and number ranges.

export const DEFAULT_COUNTRY = "AE";

// Shown first in the country list: the UAE, its neighbours, and the
// countries most of the clinic's patients come from.
const PRIORITY = ["AE", "SA", "QA", "KW", "BH", "OM", "GB", "IN", "PK", "EG", "LB", "JO", "PH", "US"];

const regionNames =
  typeof Intl !== "undefined" && Intl.DisplayNames ? new Intl.DisplayNames(["en"], { type: "region" }) : null;

function country(code) {
  return { code, name: regionNames?.of(code) || code, dial: getCountryCallingCode(code) };
}

export const PRIORITY_COUNTRIES = PRIORITY.map(country);
export const OTHER_COUNTRIES = getCountries()
  .filter((c) => !PRIORITY.includes(c))
  .map(country)
  .sort((a, b) => a.name.localeCompare(b.name));

export function dialCode(code) {
  return getCountryCallingCode(code);
}

// Returns "" when valid, otherwise a short message to show the visitor.
export function validatePhone(value, { required = true } = {}) {
  if (!value) return required ? "Please enter your phone number." : "";
  const parsed = parsePhoneNumberFromString(value);
  if (!parsed || !parsed.isValid()) {
    return "That doesn't look like a valid number for the selected country. Please check it.";
  }
  return "";
}

export function isValidPhone(value) {
  return !validatePhone(value);
}

// "+971501234567" -> "+971 50 123 4567" for display.
export function formatPhone(value) {
  const parsed = value ? parsePhoneNumberFromString(value) : null;
  return parsed ? parsed.formatInternational() : value || "";
}

// Stored value -> { country, national } for the two parts of the field.
export function splitPhone(value, fallbackCountry = DEFAULT_COUNTRY) {
  const parsed = value ? parsePhoneNumberFromString(value) : null;
  if (parsed) return { country: parsed.country || fallbackCountry, national: parsed.formatNational() };
  return { country: fallbackCountry, national: "" };
}

// What the visitor typed (in the chosen country) -> stored value. Handles a
// leading trunk 0 ("050 123 4567" -> "+971501234567") and a number typed or
// pasted with its own "+" code, which also switches the country.
export function combinePhone(countryCode, national) {
  const typed = (national || "").trim();
  if (!/\d/.test(typed)) return { value: "", country: countryCode };
  const parsed = typed.startsWith("+")
    ? parsePhoneNumberFromString(typed)
    : parsePhoneNumberFromString(typed, countryCode);
  if (parsed) return { value: parsed.number, country: parsed.country || countryCode };
  const digits = typed.replace(/\D/g, "");
  return { value: typed.startsWith("+") ? `+${digits}` : `+${dialCode(countryCode)}${digits}`, country: countryCode };
}
