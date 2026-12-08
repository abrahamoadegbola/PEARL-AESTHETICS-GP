import { parsePhoneNumberFromString } from "libphonenumber-js";
import BUSINESS from "../data/business";
import { DEFAULT_COUNTRY, formatPhone } from "./phone";

export function buildWhatsAppLink(message, phone = BUSINESS.whatsappNumber) {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${phone}?text=${encoded}`;
}

export function generalInquiryMessage() {
  return `Hi ${BUSINESS.shortName}, I'd like to find out more about your treatments.`;
}

export function bookingWhatsAppMessage(booking) {
  return [
    `Hi ${BUSINESS.shortName}, I'd like to confirm a consultation booking:`,
    `• Category: ${booking.category}`,
    booking.doctor ? `• Doctor: ${booking.doctor}` : null,
    `• Preferred date: ${booking.date}`,
    `• Preferred time: ${booking.time}`,
    `• Name: ${booking.name}`,
    `• Phone: ${formatPhone(booking.phone)}`,
    booking.notes ? `• Notes: ${booking.notes}` : null,
    `• Reference: ${booking.id}`,
  ]
    .filter(Boolean)
    .join("\n");
}

export function orderWhatsAppMessage(order) {
  const lines = order.items.map((item) => `• ${item.qty} x ${item.name} — AED ${item.price * item.qty}`);
  return [
    `Hi ${BUSINESS.shortName}, I'd like to arrange payment for my order:`,
    `Order reference: ${order.id}`,
    ...lines,
    `Total: AED ${order.total}`,
    `Name: ${order.customer.name}`,
    `Phone: ${formatPhone(order.customer.phone)}`,
  ].join("\n");
}

export function productInquiryMessage(product) {
  return `Hi ${BUSINESS.shortName}, I'd like to ask about ${product.name} (AED ${product.price}).`;
}

// ---------- Staff -> patient (admin panel) ----------

// A stored phone number -> the digits wa.me needs ("971501234567").
// Older bookings may hold a local number ("050 123 4567"), read as UAE.
export function whatsAppNumber(phone) {
  if (!phone) return null;
  const parsed = parsePhoneNumberFromString(String(phone), DEFAULT_COUNTRY);
  if (parsed?.isPossible()) return parsed.number.slice(1);
  const digits = String(phone).replace(/\D/g, "");
  return digits || null;
}

// Opens a chat with the patient/customer, or null if there's no number.
export function patientWhatsAppLink(phone, message) {
  const number = whatsAppNumber(phone);
  return number ? buildWhatsAppLink(message, number) : null;
}

export function staffBookingMessage(booking) {
  const firstName = (booking.name || "").split(" ")[0];
  const when = [booking.date, booking.time].filter(Boolean).join(" at ");
  return [
    `Hi${firstName ? ` ${firstName}` : ""}, this is ${BUSINESS.shortName}.`,
    `Thank you for your consultation request${booking.category ? ` for ${booking.category}` : ""}${when ? ` on ${when}` : ""}.`,
    "We'd love to confirm your appointment. Does this time still suit you?",
    booking.id ? `Reference: ${booking.id}` : null,
  ]
    .filter(Boolean)
    .join("\n");
}

export function staffOrderMessage(order) {
  const firstName = (order.customer?.name || "").split(" ")[0];
  return [
    `Hi${firstName ? ` ${firstName}` : ""}, this is ${BUSINESS.shortName} about your order ${order.id} (AED ${order.total}).`,
    order.paymentStatus === "paid"
      ? "Your payment is confirmed. We'd like to arrange delivery: when suits you?"
      : "We'd like to arrange payment and delivery with you.",
  ].join("\n");
}
