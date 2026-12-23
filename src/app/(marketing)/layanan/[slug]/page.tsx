import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { services } from "@/data/services";
import { siteConfig } from "@/config/site";
import { createWhatsAppUrl } from "@/lib/utils";
import { FooterBackground } from "@/components/sections/FooterBackground";
import { ServiceLiveChat } from "@/components/chat/ServiceLiveChat";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildServiceJsonLd,
} from "@/lib/seo";

export const revalidate = 300;

interface ServiceDetailPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: ServiceDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = services.find((item) => item.slug === slug);

  if (!service) {
    return {
      title: "Layanan Tidak Ditemukan",
    };
  }

  const canonicalPath = `/layanan/${service.slug}`;

  return {
    title: `${service.title} — Jasa Tugas & Implementasi Bisnis`,
    description: service.description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      url: `${siteConfig.url}${canonicalPath}`,
      title: `${service.title} | ${siteConfig.name}`,
      description: service.description,
    },
    twitter: {
      card: "summary_large_image",
      title: `${service.title} | ${siteConfig.name}`,
      description: service.description,
    },
  };
}

export default async function ServiceDetailPage({
  params,
}: ServiceDetailPageProps) {
  const { slug } = await params;
  const service = services.find((item) => item.slug === slug);

  if (!service) {
    notFound();
  }

  const waUrl = createWhatsAppUrl(
    siteConfig.whatsappNumber,
    `Halo bikin.in, saya ingin konsultasi layanan ${service.title} untuk kebutuhan proyek/tugas saya.`
  );

  const breadcrumbItems = [
    { name: "Beranda", path: "/" },
    { name: "Layanan", path: "/layanan" },
    { name: service.title, path: `/layanan/${service.slug}` },
  ];

  return (
    <article className="relative overflow-hidden py-12 sm:py-20">
      <JsonLd data={buildServiceJsonLd(service)} />
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbItems)} />
      {service.faqs.length > 0 && (
        <JsonLd data={buildFaqJsonLd(service.faqs)} />
      )}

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

      <div className="relative z-10 mx-auto max-w-5xl px-4">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 text-xs font-medium sm:text-sm"
          style={{ color: "var(--text-secondary)" }}
        >
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="transition-opacity hover:opacity-80">
                Beranda
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href="/layanan"
                className="transition-opacity hover:opacity-80"
              >
                Layanan
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li
              className="font-semibold"
              style={{ color: "var(--text-primary)" }}
              aria-current="page"
            >
              {service.title}
            </li>
          </ol>
        </nav>

        <header className="max-w-3xl">
          <p
            className="text-xs font-bold uppercase tracking-widest"
            style={{ color: "var(--accent-trace)" }}
          >
            {service.categoryLabel} • {service.estimatedDays}
          </p>
          <h1
            className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl"
            style={{ color: "var(--text-primary)" }}
          >
            {service.title}
          </h1>
          <p
            className="mt-4 text-base leading-relaxed sm:text-lg"
            style={{ color: "var(--text-secondary)" }}
          >
            {service.description}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-press inline-flex items-center justify-center rounded-xl px-6 py-3 text-sm font-semibold shadow-sm"
              style={{
                backgroundColor: "var(--cta-bg)",
                color: "var(--cta-text)",
              }}
            >
              Konsultasi {service.title} via WhatsApp
            </a>
            <Link
              href="/order"
              className="inline-flex items-center gap-1.5 py-2 text-sm font-semibold transition-opacity hover:opacity-80"
              style={{ color: "var(--text-primary)" }}
            >
              <span>Kirim Brief Online</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </header>

        <section
          aria-labelledby="ringkasan-layanan"
          className="mt-12 grid gap-8 pt-10 lg:grid-cols-12"
          style={{ borderTop: "1px solid var(--surface-border)" }}
        >
          <div className="lg:col-span-5">
            <h2
              id="ringkasan-layanan"
              className="text-xl font-bold tracking-tight sm:text-2xl"
              style={{ color: "var(--text-primary)" }}
            >
              Masalah yang Sering Dialami &amp; Solusi Kami
            </h2>
            <p
              className="mt-3 text-sm leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              {service.answerSummary}
            </p>
            <p
              className="mt-3 text-xs font-medium"
              style={{ color: "var(--text-secondary)" }}
            >
              Cocok untuk:{" "}
              <span style={{ color: "var(--text-primary)" }}>
                {service.targetAudience}
              </span>
            </p>
          </div>

          <div className="lg:col-span-7">
            <ul
              className="divide-y"
              style={{ borderColor: "var(--surface-border)" }}
            >
              {service.painPoints.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-3 py-4 first:pt-0 last:pb-0 text-sm leading-relaxed"
                  style={{
                    borderColor: "var(--surface-border)",
                    color: "var(--text-secondary)",
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="mt-0.5 font-bold"
                    style={{ color: "var(--accent-trace)" }}
                  >
                    •
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section
          aria-labelledby="contoh-penerapan"
          className="mt-12 pt-10"
          style={{ borderTop: "1px solid var(--surface-border)" }}
        >
          <div className="max-w-2xl">
            <h2
              id="contoh-penerapan"
              className="text-xl font-bold tracking-tight sm:text-2xl"
              style={{ color: "var(--text-primary)" }}
            >
              Bisa untuk Tugas Maupun Implementasi Bisnis
            </h2>
            <p
              className="mt-2 text-sm leading-relaxed sm:text-base"
              style={{ color: "var(--text-secondary)" }}
            >
              Berikut gambaran nyata bagaimana layanan {service.title} di{" "}
              <strong style={{ color: "var(--text-primary)" }}>bikin.in</strong>{" "}
              menjawab kebutuhan akademik maupun operasional bisnis Anda.
            </p>
          </div>

          <div className="mt-8 grid gap-10 md:grid-cols-2">
            {service.useCases.map((item) => (
              <article
                key={item.title}
                className="pt-5"
                style={{ borderTop: "1px solid var(--surface-border)" }}
              >
                <span
                  className="text-xs font-bold uppercase tracking-widest"
                  style={{ color: "var(--accent-trace)" }}
                >
                  {item.track}
                </span>
                <h3
                  className="mt-2 text-lg font-bold tracking-tight"
                  style={{ color: "var(--text-primary)" }}
                >
                  {item.title}
                </h3>

                <dl className="mt-4 space-y-3 text-sm leading-relaxed">
                  <div>
                    <dt
                      className="text-xs font-semibold uppercase tracking-wider"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      Kendala yang Dihadapi
                    </dt>
                    <dd
                      className="mt-1"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {item.problem}
                    </dd>
                  </div>
                  <div>
                    <dt
                      className="text-xs font-semibold uppercase tracking-wider"
                      style={{ color: "var(--text-primary)" }}
                    >
                      Eksekusi bikin.in
                    </dt>
                    <dd
                      className="mt-1"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {item.solution}
                    </dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="alur-dan-deliverable"
          className="mt-12 grid gap-10 pt-10 md:grid-cols-2"
          style={{ borderTop: "1px solid var(--surface-border)" }}
        >
          <div>
            <h2
              id="alur-dan-deliverable"
              className="text-xl font-bold tracking-tight"
              style={{ color: "var(--text-primary)" }}
            >
              Alur Pengerjaan
            </h2>
            <ol className="mt-4 space-y-3.5">
              {service.workflowSteps.map((step, index) => (
                <li
                  key={step}
                  className="flex items-baseline gap-3 text-sm leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <span
                    className="font-mono text-xs font-bold tabular-nums"
                    style={{ color: "var(--accent-trace)" }}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div>
            <h2
              className="text-xl font-bold tracking-tight"
              style={{ color: "var(--text-primary)" }}
            >
              Deliverable yang Anda Terima
            </h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed">
              {service.deliverables.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <span
                    aria-hidden="true"
                    className="font-semibold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    ✓
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {service.faqs.length > 0 && (
          <section
            aria-labelledby="faq-kategori"
            className="mt-12 pt-10"
            style={{ borderTop: "1px solid var(--surface-border)" }}
          >
            <h2
              id="faq-kategori"
              className="text-xl font-bold tracking-tight sm:text-2xl"
              style={{ color: "var(--text-primary)" }}
            >
              Pertanyaan Umum — {service.title}
            </h2>
            <div className="mt-8 grid gap-x-10 gap-y-7 sm:grid-cols-2">
              {service.faqs.map((faq) => (
                <article
                  key={faq.question}
                  className="pt-4"
                  style={{ borderTop: "1px solid var(--surface-border)" }}
                >
                  <h3
                    className="text-base font-semibold"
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
        )}

        <div
          className="mt-12 flex flex-col items-start justify-between gap-4 pt-8 sm:flex-row sm:items-center"
          style={{ borderTop: "1px solid var(--surface-border)" }}
        >
          <div>
            <p
              className="text-base font-bold"
              style={{ color: "var(--text-primary)" }}
            >
              Punya kasus khusus di luar contoh di atas?
            </p>
            <p
              className="mt-1 text-sm"
              style={{ color: "var(--text-secondary)" }}
            >
              Ceritakan kebutuhan Anda—tim kami siap bantu scoping teknisnya
              secara gratis.
            </p>
          </div>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-press shrink-0 rounded-xl px-6 py-3 text-sm font-semibold shadow-sm"
            style={{
              backgroundColor: "var(--cta-bg)",
              color: "var(--cta-text)",
            }}
          >
            Diskusikan Sekarang
          </a>
        </div>
      </div>

      <ServiceLiveChat
        serviceTitle={service.title}
        serviceSlug={service.slug}
      />
    </article>
  );
}
