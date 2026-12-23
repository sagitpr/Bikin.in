import Link from "next/link";
import { faqs } from "@/data/faq";
import { siteConfig } from "@/config/site";
import { createWhatsAppUrl } from "@/lib/utils";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildFaqJsonLd } from "@/lib/seo";
import { FaqAccordion } from "@/components/sections/FaqAccordion";

export function FaqSection() {
  const waUrl = createWhatsAppUrl(
    siteConfig.whatsappNumber,
    "Halo bikin.in, saya ingin berdiskusi mengenai kebutuhan tugas / proyek bisnis saya."
  );

  return (
    <section
      aria-labelledby="faq-section-heading"
      className="py-16 sm:py-24"
      style={{ borderTop: "1px solid var(--surface-border)" }}
    >
      <JsonLd data={buildFaqJsonLd(faqs)} />

      <div className="mx-auto grid max-w-6xl gap-12 px-4 lg:grid-cols-12 lg:gap-14">
        <div className="flex flex-col justify-between gap-10 lg:col-span-5">
          <div>
            <h2
              id="faq-section-heading"
              className="text-2xl font-bold tracking-tight sm:text-3xl sm:leading-snug"
              style={{ color: "var(--text-primary)" }}
            >
              Pertanyaan yang Sering Diajukan
            </h2>
            <p
              className="mt-3 text-sm leading-relaxed sm:text-base"
              style={{ color: "var(--text-secondary)" }}
            >
              Panduan lengkap mengenai alur konsultasi gratis, estimasi biaya
              transparan, jaminan kerahasiaan data, standar QA, hingga garansi
              revisi bersama tim{" "}
              <strong style={{ color: "var(--text-primary)" }}>bikin.in</strong>
              .
            </p>
          </div>

          <div
            className="pt-6"
            style={{ borderTop: "1px solid var(--surface-border)" }}
          >
            <h3
              className="text-lg font-bold tracking-tight sm:text-xl"
              style={{ color: "var(--text-primary)" }}
            >
              Siap Diskusikan Tugas atau Proyek Bisnis Anda?
            </h3>
            <p
              className="mt-2 text-sm leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              Kirimkan ringkasan kebutuhan Anda sekarang untuk mendapatkan
              scoping teknis dan estimasi langsung dari Project Manager kami.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-press inline-flex items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold shadow-sm"
                style={{
                  backgroundColor: "var(--cta-bg)",
                  color: "var(--cta-text)",
                }}
              >
                Mulai Konsultasi Sekarang
              </a>
              <Link
                href="/order"
                className="inline-flex items-center gap-1.5 text-sm font-semibold transition-opacity hover:opacity-80"
                style={{ color: "var(--text-primary)" }}
              >
                <span>Kirim Brief Online</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <FaqAccordion items={faqs} />
        </div>
      </div>
    </section>
  );
}
