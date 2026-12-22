import Link from "next/link";
import type { BlogPost, Destination, Tour } from "@/content/types";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { OptimizedImage } from "@/components/ui/OptimizedImage";
import { DataTable } from "@/components/ui/DataTable";
import { Faq } from "@/components/ui/Faq";
import { Button } from "@/components/ui/Button";
import { JsonLd } from "@/components/seo/JsonLd";
import { ItineraryTimeline } from "./ItineraryTimeline";
import { TourGallery } from "./TourGallery";
import { TourCard } from "./TourCard";
import { BookingForm } from "@/components/booking/BookingForm";
import { StickyBookingBar } from "@/components/booking/StickyBookingBar";
import { WhatsAppContextSetter } from "@/components/booking/WhatsAppContextSetter";
import {
  IconArrowRight,
  IconBus,
  IconCalendar,
  IconCheck,
  IconClock,
  IconGlobe,
  IconMapPin,
  IconWhatsApp,
  IconX,
} from "@/components/ui/icons";
import { priceHeadline, optionAmount, formatMoney } from "@/lib/format";
import { buildQuestionWhatsappUrl } from "@/lib/whatsapp";
import { absoluteUrl } from "@/content/config";
import {
  breadcrumbJsonLd,
  faqJsonLd,
  tourJsonLd,
} from "@/lib/seo";
import styles from "./TourDetail.module.css";

export function TourDetail({
  tour,
  destination,
  relatedPost,
  relatedTours = [],
  categoryHref,
  categoryLabel,
}: {
  tour: Tour;
  destination: Destination;
  relatedPost?: BlogPost;
  relatedTours?: Tour[];
  categoryHref?: string;
  categoryLabel?: string;
}) {
  const crumbs = [
    { name: "Strona główna", path: "/" },
    { name: `Wycieczki z ${destination.nameGenitive}`, path: `${destination.routeBase}/` },
    { name: tour.title, path: `${tour.route}/` },
  ];

  const quickFacts = [
    { icon: <IconMapPin />, label: "Wyjazd", value: tour.departure },
    { icon: <IconClock />, label: "Czas", value: tour.durationLabel },
    { icon: <IconCalendar />, label: "Dostępność", value: tour.availabilityLabel },
    { icon: <IconBus />, label: "Transport", value: tour.transport },
    { icon: <IconClock />, label: "Odbiór", value: tour.pickupLabel },
    {
      icon: <IconGlobe />,
      label: "Przewodnik",
      value: tour.guide.polishConfirmed ? "Polski" : tour.guide.label,
    },
  ];

  // Quick question = a pure question intent (title + URL only), never booking data.
  const waQuick = buildQuestionWhatsappUrl({
    type: "tour",
    title: tour.title,
    url: absoluteUrl(tour.seo.canonicalPath),
  });

  const bookingOption = {
    slug: tour.slug,
    title: tour.title,
    departure: tour.departure,
    destination: tour.destination,
    canonicalPath: tour.seo.canonicalPath,
    childAgeMin: tour.price.childAgeMin,
    childAgeMax: tour.price.childAgeMax,
    uniform: tour.price.uniform,
  };

  const head = priceHeadline(tour.price);
  // When the tour prices its options as selectable purchase choices (e.g.
  // guide-language tiers), surface them in the booking selector. Ordinary
  // adult/child/free tiers leave this undefined and nothing changes.
  const bookingChoices = tour.price.choiceLabel
    ? tour.price.options.map((o) => ({
        label: o.label,
        amount: o.amount,
        currency: o.currency ?? tour.price.currency,
      }))
    : undefined;

  return (
    <article className={styles.page}>
      <JsonLd
        data={[breadcrumbJsonLd(crumbs), tourJsonLd(tour), faqJsonLd(tour.faqs)]}
      />
      <WhatsAppContextSetter type="tour" title={tour.title} />

      <div className="container">
        <Breadcrumbs crumbs={crumbs} />
      </div>

      {/* --- top: gallery + summary / sticky booking card --- */}
      <section className={`container ${styles.top}`}>
        <div className={styles.main}>
          {tour.gallery.length > 1 ? (
            <TourGallery images={tour.gallery} />
          ) : (
            <div className={styles.gallery}>
              <div className={styles.heroImg}>
                <OptimizedImage image={tour.heroImage} priority rounded />
              </div>
            </div>
          )}

          <h1 className={styles.title}>{tour.h1}</h1>
          <p className={styles.lead}>{tour.shortDescription}</p>

          <ul className={styles.facts}>
            {quickFacts.map((f) => (
              <li key={f.label} className={styles.fact}>
                <span className={styles.factIcon}>{f.icon}</span>
                <span>
                  <span className={styles.factLabel}>{f.label}</span>
                  <span className={styles.factValue}>{f.value}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <aside className={styles.aside}>
          <div className={styles.bookingCard}>
            <div className={styles.priceHead}>
              <div className={styles.priceMain}>
                <span className={styles.priceBig}>{head.value}</span>
                {head.captionLong ? (
                  <span className={styles.priceCaption}>{head.captionLong}</span>
                ) : null}
              </div>
              {tour.availabilityLabel ? (
                <span className={styles.availPill}>{tour.availabilityLabel}</span>
              ) : null}
            </div>

            <ul className={styles.priceList}>
              {tour.price.options.map((opt) => (
                <li key={opt.label}>
                  <span>{opt.label}</span>
                  <strong>{optionAmount(opt)}</strong>
                </li>
              ))}
            </ul>

            <div className={styles.ctaGroup}>
              <Button
                href="#rezerwacja"
                size="md"
                fullWidth
                analytics={{
                  ctaId: "tour_booking",
                  ctaType: "booking",
                  placement: "tour_booking",
                  tourSlug: tour.slug,
                  destination: tour.destination,
                }}
              >
                Zarezerwuj wycieczkę
              </Button>
              <Button
                href={waQuick}
                external
                variant="whatsappSubtle"
                size="sm"
                fullWidth
                iconLeft={<IconWhatsApp />}
                analytics={{
                  ctaId: "tour_quick_whatsapp",
                  ctaType: "whatsapp",
                  placement: "quick_question",
                  waIntent: "enquiry",
                  tourSlug: tour.slug,
                  destination: tour.destination,
                }}
              >
                Szybkie pytanie na WhatsApp
              </Button>
            </div>

            <p className={styles.noPay}>
              <IconCheck className={styles.noPayIcon} />
              <span>Bez przedpłaty - płacisz dopiero przy rozpoczęciu wycieczki.</span>
            </p>
          </div>
        </aside>
      </section>

      {/* --- content --- */}
      <div className={`container ${styles.contentWrap}`}>
        <div className={styles.content}>
          <section className={styles.block}>
            <h2 className={styles.h2}>Plan dnia</h2>
            <ItineraryTimeline steps={tour.itinerary} />
          </section>

          {tour.planningNote && (
            <section className={styles.block}>
              <h2 className={styles.h2}>Ile trwa i jak daleko</h2>
              <p className={styles.para}>{tour.planningNote}</p>
            </section>
          )}

          <section className={styles.block}>
            <div className={styles.twoCol}>
              <div className={styles.includeBox}>
                <h3 className={styles.h3}>Cena zawiera</h3>
                <ul className={styles.checkList}>
                  {tour.included.map((it) => (
                    <li key={it}>
                      <IconCheck className={styles.yes} /> {it}
                    </li>
                  ))}
                </ul>
              </div>
              <div className={styles.excludeBox}>
                <h3 className={styles.h3}>Cena nie zawiera</h3>
                <ul className={styles.checkList}>
                  {tour.excluded.map((it) => (
                    <li key={it}>
                      <IconX className={styles.no} /> {it}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section className={styles.block}>
            <h2 className={styles.h2}>Ceny</h2>
            <DataTable
              responsive
              columns={["Wariant", "Cena"]}
              rows={tour.price.options.map((opt) => [
                opt.note ? `${opt.label} (${opt.note})` : opt.label,
                optionAmount(opt),
              ])}
            />
            <p className={styles.note}>
              Ceny w {tour.price.currency}.{" "}
              {tour.price.note
                ? tour.price.note
                : "Ostateczny koszt może zależeć od strefy hotelowej i opcjonalnych atrakcji."}
            </p>
          </section>

          {tour.transferSupplements.length > 0 && (
            <section className={styles.block}>
              <h2 className={styles.h2}>Dopłaty za transfer</h2>
              <DataTable
                responsive
                columns={["Strefa / hotele", "Dopłata (od osoby)"]}
                rows={tour.transferSupplements.map((t) => [
                  t.zone,
                  `+${formatMoney(t.amount, tour.price.currency)} / os.`,
                ])}
              />
            </section>
          )}

          <section className={styles.block}>
            <h2 className={styles.h2}>Odbiór z hotelu</h2>
            <p className={styles.para}>
              Odbiór i powrót odbywają się pod hotel. Planowany odbiór: {tour.pickupLabel}. Dokładną
              godzinę potwierdzamy na WhatsApp przed wyjazdem, ponieważ zależy ona od trasy danego
              dnia.
            </p>
          </section>

          <section className={styles.block}>
            <h2 className={styles.h2}>O wycieczce</h2>
            {tour.overview.split("\n\n").map((p) => (
              <p key={p.slice(0, 24)} className={styles.para}>
                {p}
              </p>
            ))}
            {tour.compare && (
              <p className={styles.compare}>
                {tour.compare.note}{" "}
                <Link href={tour.compare.href} className={styles.compareLink}>
                  {tour.compare.linkLabel} <IconArrowRight />
                </Link>
              </p>
            )}
          </section>

          {tour.attractions && tour.attractions.length > 0 && (
            <section className={styles.block}>
              <h2 className={styles.h2}>Co zobaczysz</h2>
              {tour.attractions.map((a) => (
                <div key={a.title} className={styles.attraction}>
                  <h3 className={styles.h3}>{a.title}</h3>
                  <p className={styles.para}>{a.body}</p>
                </div>
              ))}
            </section>
          )}

          <section className={styles.block}>
            <div className={styles.twoCol}>
              <div>
                <h3 className={styles.h3}>Co zabrać</h3>
                <ul className={styles.dotList}>
                  {tour.whatToBring.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className={styles.h3}>Warto wiedzieć</h3>
                <ul className={styles.dotList}>
                  {tour.requirements.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {tour.extras.length > 0 && (
            <section className={styles.block}>
              <h2 className={styles.h2}>Opcjonalne atrakcje</h2>
              <ul className={styles.extras}>
                {tour.extras.map((e) => (
                  <li key={e.label}>
                    <strong>{e.label}</strong> - {e.note}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className={styles.block}>
            <h2 className={styles.h2}>Rezerwacja i potwierdzenie</h2>
            <p className={styles.para}>{tour.cancellationPolicy}</p>
          </section>

          {/* --- booking form anchor target --- */}
          <section className={styles.block} id="rezerwacja">
            <h2 className={styles.h2}>Zarezerwuj tę wycieczkę</h2>
            <p className={styles.para}>
              Uzupełnij dane - przygotujemy gotową wiadomość na WhatsApp, a my potwierdzimy
              dostępność, godzinę odbioru i cenę.
            </p>
            <div className={styles.formShell}>
              <BookingForm
                tours={[bookingOption]}
                fixedTourSlug={tour.slug}
                priceChoices={bookingChoices}
                choiceLabel={tour.price.choiceLabel}
              />
            </div>
          </section>

          <section className={styles.block}>
            <h2 className={styles.h2}>Najczęstsze pytania</h2>
            <Faq items={tour.faqs} />
          </section>

          {/* related tours */}
          {relatedTours.length > 0 && (
            <section className={styles.block}>
              <h2 className={styles.h2}>Podobne wycieczki</h2>
              <div className={styles.relatedTours}>
                {relatedTours.map((rt) => (
                  <TourCard key={rt.route} tour={rt} placement="related_tours" />
                ))}
              </div>
            </section>
          )}

          {/* related */}
          <section className={`${styles.block} ${styles.related}`}>
            <Link href={`${destination.routeBase}/`} className={styles.relatedCard}>
              <span className={styles.relatedKicker}>Kierunek</span>
              <span className={styles.relatedTitle}>Wycieczki z {destination.nameGenitive}</span>
              <span className={styles.relatedMore}>
                Zobacz kierunek <IconArrowRight />
              </span>
            </Link>
            {categoryHref && categoryLabel && (
              <Link href={categoryHref} className={styles.relatedCard}>
                <span className={styles.relatedKicker}>Rodzaj</span>
                <span className={styles.relatedTitle}>{categoryLabel}</span>
                <span className={styles.relatedMore}>
                  Zobacz kategorię <IconArrowRight />
                </span>
              </Link>
            )}
            {relatedPost && (
              <Link href={`${relatedPost.route}/`} className={styles.relatedCard}>
                <span className={styles.relatedKicker}>Poradnik</span>
                <span className={styles.relatedTitle}>{relatedPost.title}</span>
                <span className={styles.relatedMore}>
                  Czytaj poradnik <IconArrowRight />
                </span>
              </Link>
            )}
          </section>
        </div>
      </div>

      <StickyBookingBar
        priceValue={head.value}
        priceCaption={head.captionLong}
        priceCaptionShort={head.captionShort}
        bookingOption={bookingOption}
        tourTitle={tour.title}
        priceChoices={bookingChoices}
        choiceLabel={tour.price.choiceLabel}
      />
    </article>
  );
}
