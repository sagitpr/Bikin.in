import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { createWhatsAppUrl } from "@/lib/utils";
import { OrderForm } from "@/components/sections/OrderForm";
import { FooterBackground } from "@/components/sections/FooterBackground";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  buildBreadcrumbJsonLd,
  buildContactPageJsonLd,
  buildFaqJsonLd,
} from "@/lib/seo";

const contactFaqs = [
  {
    question: "Berapa lama estimasi respon setelah mengirim brief di bikin.in?",
    answer:
      "Tim Project Manager bikin.in meninjau setiap brief yang masuk dan memberikan respon estimasi biaya serta timeline pengerjaan dalam waktu maksimal 1x24 jam di hari kerja (atau lebih cepat melalui WhatsApp resmi).",
  },
  {
    question: "Apakah konsultasi awal dan estimasi biaya dikenakan tarif?",
    answer:
      "Tidak. Sesi konsultasi awal, scoping kebutuhan, dan penyusunan estimasi biaya di bikin.in bersifat gratis tanpa komitmen sebelum kesepakatan pengerjaan dimulai.",
  },
  {
    question: "Apa saja yang perlu disiapkan saat mengirim brief proyek?",
    answer:
      "Cukup cantumkan nama, kontak aktif (WhatsApp atau email), gambaran kebutuhan atau fitur yang diinginkan, serta target deadline jika ada. Detail teknis dapat didiskusikan bersama tim kami.",
  },
  {
    question: "Bagaimana jaminan kerahasiaan data dan brief klien di bikin.in?",
    answer:
      "Seluruh file brief, dokumen referensi, dataset, dan identitas klien dijaga kerahasiaannya secara ketat dan hanya digunakan untuk keperluan eksekusi proyek yang disepakati.",
  },
];

const trustHighlights = [
  {
    step: "01",
    title: "Scoping & Estimasi Gratis",
    desc: "Diskusikan kebutuhan proyek Anda dan dapatkan rincian biaya serta timeline secara transparan sebelum mulai.",
  },
  {
    step: "02",
    title: "Privasi & Kerahasiaan Terjaga",
    desc: "Brief, dokumen, dataset, hingga source code proyek dijaga rahasia dan tidak dipublikasikan tanpa izin.",
  },
  {
    step: "03",
    title: "Eksekusi Rapi & Garansi Revisi",
    desc: "Dikerjakan oleh tim spesialis lintas bidang dengan checkpoint progres yang jelas dan kuota revisi terjamin.",
  },
];

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Kontak & Kirim Brief Konsultasi Proyek",
  description:
    "Hubungi tim bikin.in untuk konsultasi gratis dan kirim brief proyek digital: pembuatan website, mobile app, UI/UX design, machine learning, data science, makalah, dan IoT.",
  keywords: [
    "kontak bikin.in",
    "konsultasi proyek digital",
    "jasa pembuatan website",
    "jasa aplikasi mobile",
    "jasa olah data",
    "kirim brief proyek",
  ],
  alternates: {
    canonical: "/order",
  },
  openGraph: {
    url: `${siteConfig.url}/order`,
    title: `Kontak & Kirim Brief Konsultasi Proyek | ${siteConfig.name}`,
    description:
      "Konsultasi gratis dan kirim brief proyek digital Anda ke tim bikin.in untuk mendapatkan estimasi biaya dan timeline pengerjaan.",
  },
  twitter: {
    card: "summary_large_image",
    title: `Kontak & Kirim Brief Konsultasi Proyek | ${siteConfig.name}`,
    description:
      "Konsultasi gratis dan kirim brief proyek digital Anda ke tim bikin.in.",
  },
};

export default function OrderPage() {
  const waUrl = createWhatsAppUrl(
    siteConfig.whatsappNumber,
    "Halo bikin.in, saya ingin konsultasi dan mengirim brief proyek."
  );

  const breadcrumbItems = [
    { name: "Beranda", path: "/" },
    { name: "Contact & Kirim Brief", path: "/order" },
  ];

  return (
    <section className="relative overflow-hidden py-14 sm:py-24">
      <JsonLd data={buildContactPageJsonLd()} />
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbItems)} />
      <JsonLd data={buildFaqJsonLd(contactFaqs)} />

      <FooterBackground />
      <div
        aria-hidden="true"
        className="hero-bg-overlay pointer-events-none absolute inset-0 theme-transition"
      />
      <div
        aria-hidden="true"
        className="footer-top-fade pointer-events-none absolute inset-x-0 top-0 h-24 theme-transition"
      />
      <div
        aria-hidden="true"
        className="hero-bottom-fade pointer-events-none absolute inset-x-0 bottom-0 h-24 theme-transition"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-14">
          <aside className="space-y-10 lg:col-span-5">
            <header>
              <h1
                className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-[2.6rem] lg:leading-[1.15]"
                style={{ color: "var(--text-primary)" }}
              >
                Hubungi Tim &amp; Kirim Brief Proyek Anda
              </h1>
              <p
                className="mt-4 text-sm leading-relaxed sm:text-base"
                style={{ color: "var(--text-secondary)" }}
              >
                Butuh partner eksekusi untuk website, aplikasi mobile, UI/UX,
                olah data, dokumen, atau proyek IoT? Kirimkan ringkasan
                kebutuhan Anda melalui formulir atau hubungi kami langsung untuk
                konsultasi dan estimasi gratis.
              </p>
            </header>

            <div
              className="space-y-5 pt-6"
              style={{ borderTop: "1px solid var(--surface-border)" }}
            >
              <div>
                <h2
                  className="text-xs font-bold uppercase tracking-widest"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Kanal Kontak Resmi
                </h2>
                <div className="mt-4 flex flex-col gap-3 sm:flex-row lg:flex-col">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-press inline-flex items-center justify-between rounded-xl px-5 py-3 text-sm font-semibold shadow-sm"
                    style={{
                      backgroundColor: "var(--cta-bg)",
                      color: "var(--cta-text)",
                    }}
                  >
                    <span>Konsultasi Cepat via WhatsApp</span>
                    <span aria-hidden="true">→</span>
                  </a>

                  <a
                    href={`mailto:${siteConfig.email}`}
                    className="inline-flex items-center justify-between py-2 text-sm font-medium transition-opacity hover:opacity-80"
                    style={{ color: "var(--text-primary)" }}
                  >
                    <span>{siteConfig.email}</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </div>

              <dl
                className="grid grid-cols-2 gap-6 pt-4 text-xs"
                style={{ borderTop: "1px solid var(--surface-border)" }}
              >
                <div>
                  <dt style={{ color: "var(--text-secondary)" }}>
                    Respon Awal
                  </dt>
                  <dd
                    className="mt-1 text-sm font-semibold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Maks. 1×24 Jam
                  </dd>
                </div>
                <div>
                  <dt style={{ color: "var(--text-secondary)" }}>
                    Cakupan Layanan
                  </dt>
                  <dd
                    className="mt-1 text-sm font-semibold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Seluruh Indonesia
                  </dd>
                </div>
              </dl>
            </div>

            <ol
              className="space-y-5 pt-6"
              style={{ borderTop: "1px solid var(--surface-border)" }}
            >
              {trustHighlights.map((item) => (
                <li key={item.title} className="flex gap-4">
                  <span
                    className="mt-0.5 text-xs font-bold tracking-wider tabular-nums"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {item.step}
                  </span>
                  <div>
                    <h3
                      className="text-sm font-semibold"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {item.title}
                    </h3>
                    <p
                      className="mt-1 text-xs leading-relaxed sm:text-sm"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {item.desc}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </aside>

          <div className="lg:col-span-7">
            <OrderForm />
          </div>
        </div>

        <section
          aria-labelledby="contact-faq-heading"
          className="mt-16 pt-12 sm:mt-24 sm:pt-16"
          style={{ borderTop: "1px solid var(--surface-border)" }}
        >
          <div className="max-w-2xl">
            <h2
              id="contact-faq-heading"
              className="text-2xl font-bold tracking-tight sm:text-3xl"
              style={{ color: "var(--text-primary)" }}
            >
              Pertanyaan Seputar Konsultasi &amp; Pemesanan
            </h2>
            <p
              className="mt-2 text-sm sm:text-base"
              style={{ color: "var(--text-secondary)" }}
            >
              Jawaban ringkas mengenai proses pengiriman brief, estimasi biaya,
              dan kerahasiaan proyek di bikin.in.
            </p>
          </div>

          <div className="mt-10 grid gap-x-12 gap-y-8 sm:grid-cols-2">
            {contactFaqs.map((faq) => (
              <article
                key={faq.question}
                className="pt-5"
                style={{ borderTop: "1px solid var(--surface-border)" }}
              >
                <h3
                  className="text-base font-semibold leading-snug"
                  style={{ color: "var(--text-primary)" }}
                >
                  {faq.question}
                </h3>
                <p
                  className="mt-2 text-sm leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {faq.answer}
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}
