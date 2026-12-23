import type { Metadata } from "next";
import { faqs } from "@/data/faq";

export const metadata: Metadata = {
  title: "Cara Order & FAQ",
  description: "Panduan pemesanan layanan dan pertanyaan yang sering diajukan di bikin.in.",
  alternates: {
    canonical: "/cara-order",
  },
};

export default function CaraOrderPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-16">
      <h1
        className="text-3xl font-bold tracking-tight"
        style={{ color: "var(--text-primary)" }}
      >
        Cara Order &amp; FAQ
      </h1>
      <p className="mt-2" style={{ color: "var(--text-secondary)" }}>
        Alur pemesanan cepat dan transparan untuk setiap kebutuhan tugas maupun proyek digital.
      </p>
      <div className="mt-8 space-y-6">
        {faqs.map((item) => (
          <div key={item.question} className="glass-card rounded-xl p-5">
            <h2
              className="font-semibold"
              style={{ color: "var(--text-primary)" }}
            >
              {item.question}
            </h2>
            <p
              className="mt-2 text-sm"
              style={{ color: "var(--text-secondary)" }}
            >
              {item.answer}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
