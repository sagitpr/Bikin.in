import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description: "Kenali agency bikin.in dan standar kualitas layanan konsultasi serta eksekusi project.",
  alternates: {
    canonical: "/tentang",
  },
};

export default function TentangPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-16">
      <h1
        className="text-3xl font-bold tracking-tight"
        style={{ color: "var(--text-primary)" }}
      >
        Tentang bikin.in
      </h1>
      <p className="mt-4" style={{ color: "var(--text-secondary)" }}>
        bikin.in adalah agency konsultan dan eksekusi project lintas kategori
        yang mengutamakan ketepatan waktu, kerahasiaan data, dan kualitas hasil.
      </p>
    </section>
  );
}
