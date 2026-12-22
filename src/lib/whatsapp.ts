import { siteConfig, whatsappLink } from "@/content/config";

/**
 * WhatsApp message construction. Pure and fully unit-tested. The number and
 * encoding live in one place (siteConfig / whatsappLink) so they cannot drift.
 *
 * Two strictly separate intents:
 *  - BOOKING   -> buildBookingMessage  ("Chcę zarezerwować...", carries form data)
 *  - QUESTION  -> buildQuestionMessage ("Mam pytanie...", carries page context only)
 * A question message must NEVER contain booking data (date/hotel/adults/etc).
 */

export interface BookingMessageInput {
  tourTitle: string;
  departure: string;
  date: string;
  hotel: string;
  adults: number;
  /** Paying children in the tour's child bracket. Under-min children are free and never collected here. */
  children?: number;
  /**
   * Uniform all-ages pricing: the form collected ONE participant count (in
   * `adults`), so the message states a single "Liczba osób" line and never an
   * adult/child split (no age tier exists). Omitted for ordinary tours.
   */
  uniform?: boolean;
  /** Youngest paying child age for the label (default 5). */
  childAgeMin?: number;
  /** Oldest paying child age for the label (default 11). */
  childAgeMax?: number;
  /**
   * Selected price option when the tour offers selectable purchase choices
   * (e.g. a guide-language tier). Carries the exact fare the customer picked so
   * the operator can confirm it. Omitted for ordinary single-fare tours.
   */
  choice?: { label: string; amount: number; currency: string };
  notes?: string;
  /** Canonical URL of the page the booking was started from. */
  pageUrl: string;
}

/**
 * Build the human-readable Polish booking message (before URL-encoding).
 * Booking intent is explicit ("Chcę zarezerwować..."). Only fields the customer
 * actually submitted are included - no placeholder/default rows, no under-age
 * children, no empty optionals. The children line appears only when there is at
 * least one paying child (in the tour's bracket); notes only when provided.
 */
export function buildBookingMessage(input: BookingMessageInput): string {
  const lines = [
    `Cześć! Chcę zarezerwować wycieczkę „${input.tourTitle}”. Poniżej przesyłam dane rezerwacji:`,
    "",
    `Wycieczka: ${input.tourTitle}`,
    `Miejsce wyjazdu: ${input.departure}`,
    `Data: ${input.date}`,
    `Hotel: ${input.hotel}`,
    input.uniform ? `Liczba osób: ${input.adults}` : `Dorośli: ${input.adults}`,
  ];

  // Uniform all-ages tours have no child bracket: everyone is in the single
  // "Liczba osób" count above, so no separate children line is ever added.
  if (!input.uniform && typeof input.children === "number" && input.children > 0) {
    const min = input.childAgeMin ?? 5;
    const max = input.childAgeMax ?? 11;
    lines.push(`Dzieci ${min}–${max} lat: ${input.children}`);
  }

  if (input.choice) {
    lines.push(`Wybrana opcja: ${input.choice.label} - ${input.choice.amount} ${input.choice.currency}/os.`);
  }

  const notes = input.notes?.trim();
  if (notes) lines.push(`Uwagi: ${notes}`);

  lines.push(`Strona: ${input.pageUrl}`);
  lines.push("", "Proszę o potwierdzenie dostępności, ceny i godziny odbioru.");

  return lines.join("\n");
}

/** Build the full wa.me deep link with the encoded booking message. */
export function buildBookingWhatsappUrl(input: BookingMessageInput): string {
  return whatsappLink(buildBookingMessage(input));
}

/** Page context that a question message is built from (never booking data). */
export type WhatsAppContextType =
  | "tour"
  | "destination"
  | "post"
  | "home"
  | "listing"
  | "other";

export interface QuestionContext {
  type: WhatsAppContextType;
  /**
   * Tour title / destination (genitive form, e.g. "Hurghady") / article title.
   * Ignored for home/other/listing; when a typed context has no title we fall
   * back to the generic "this page" copy so the message is never malformed.
   */
  title?: string;
  /** Absolute URL of the current page. */
  url: string;
}

/**
 * Build the Polish quick-question message (before URL-encoding). Route/context
 * aware: it identifies WHERE the visitor is and always includes the page URL.
 * It carries NO booking data.
 */
export function buildQuestionMessage(ctx: QuestionContext): string {
  const title = ctx.title?.trim();
  const url = ctx.url.trim();

  switch (ctx.type) {
    case "tour":
      if (title) return `Cześć! Mam pytanie dotyczące wycieczki „${title}”.\n${url}`;
      break;
    case "destination":
      if (title) return `Cześć! Mam pytanie dotyczące wycieczek z ${title}.\n${url}`;
      break;
    case "post":
      if (title) return `Cześć! Mam pytanie dotyczące informacji na stronie „${title}”.\n${url}`;
      break;
    case "home":
      return `Cześć! Mam pytanie dotyczące wycieczek w Egipcie.\n${url}`;
  }

  // listing / other, or a typed context missing its title.
  return `Cześć! Mam pytanie dotyczące tej strony:\n${url}`;
}

/** Build the full wa.me deep link with the encoded question message. */
export function buildQuestionWhatsappUrl(ctx: QuestionContext): string {
  return whatsappLink(buildQuestionMessage(ctx));
}

/** Generic contact link (no payload) for static CTAs where no page context applies. */
export function contactWhatsappUrl(prefill?: string): string {
  return whatsappLink(prefill);
}

/**
 * Programmatic WhatsApp handoff for the ONE non-anchor CTA (the booking-form
 * submit, which must validate before it can hand off).
 *
 * It opens wa.me in a SEPARATE browsing context (a new tab), never same-context.
 * This is deliberate and mirrors the anchor CTAs (target="_blank"):
 *  - The visitor's original tour page stays intact in its own tab, so returning
 *    from the WhatsApp app lands them back on the tour - not stranded on wa.me /
 *    the api.whatsapp.com interstitial. Same-context navigation replaced the page
 *    and broke this return flow on iOS.
 *  - This matches the reference implementation on sekretyegiptu.pl, whose
 *    floating button hands off via window.open(wa.me, "joinchat", "noopener")
 *    (Joinchat plugin) and whose tour CTAs are <a target="_blank"> links.
 *  - window.open inside the validated submit handler is not popup-blocked (it is
 *    a user-activated gesture) and the page never unloads, so the analytics hits
 *    fired just before it complete normally.
 * Note: the Android api.whatsapp.com "Continue to Chat" interstitial is WhatsApp
 * server-side behaviour of wa.me when the OS does not intercept the App Link; it
 * is identical on the Sekrety reference and is not removable from the site side
 * without a custom scheme (whatsapp://), which is unreliable and intentionally
 * avoided. Opening in a new tab keeps that interstitial off the tour page.
 * No-op during SSR/build.
 */
export function openWhatsApp(url: string): void {
  if (typeof window === "undefined") return;
  window.open(url, "_blank", "noopener");
}

export const WHATSAPP_NUMBER = siteConfig.whatsappNumber;
