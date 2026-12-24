const trustPillars = [
  {
    code: "01",
    title: "Satu Pintu Lintas Disiplin",
    desc: "Dari dokumen, olah data, UI/UX, web & mobile apps, hingga Machine Learning dan IoT—semua ditangani tim spesialis.",
  },
  {
    code: "02",
    title: "Standar QA Sebelum Kirim",
    desc: "Setiap hasil pengerjaan melewati pengecekan kualitas dan kesesuaian brief oleh Project Manager.",
  },
  {
    code: "03",
    title: "Privasi & Kerahasiaan Aman",
    desc: "File brief, dataset bisnis, dan identitas klien dijaga ketat serta tidak pernah dipublikasikan.",
  },
  {
    code: "04",
    title: "Fleksibel Tugas & Bisnis",
    desc: "Cocok untuk eksekusi tugas mendesak yang rapi maupun pendampingan konsultan untuk produk bisnis Anda.",
  },
];

export function WhyUsSection() {
  return (
    <section
      aria-labelledby="why-us-heading"
      className="py-16 sm:py-20"
    >
      <div className="mx-auto grid max-w-6xl gap-10 px-4 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-5">
          <h2
            id="why-us-heading"
            className="text-2xl font-bold tracking-tight sm:text-3xl sm:leading-snug"
            style={{ color: "var(--text-primary)" }}
          >
            Partner Eksekusi Tugas &amp; Konsultasi Bisnis yang Terukur
          </h2>
          <p
            className="mt-4 text-sm leading-relaxed sm:text-base"
            style={{ color: "var(--text-secondary)" }}
          >
            Dirancang untuk Anda yang membutuhkan hasil cepat, rapi, dan dapat
            dipertanggungjawabkan—baik untuk tenggat tugas mendesak maupun
            kebutuhan pengembangan sistem bisnis.
          </p>
          <article
            aria-label="Ringkasan layanan bikin.in"
            className="mt-5 rounded-xl border p-4 text-xs leading-relaxed sm:text-sm"
            style={{
              backgroundColor: "var(--surface-glass)",
              borderColor: "var(--surface-border)",
              color: "var(--text-secondary)",
            }}
          >
            <strong style={{ color: "var(--text-primary)" }}>bikin.in</strong>{" "}
            melayani konsultasi dan eksekusi end-to-end untuk 7 bidang: Makalah
            &amp; Dokumen, Web Development, UI/UX Design, Mobile Apps, Machine
            Learning, Data Science, dan IoT Project. Cukup kirimkan brief dan
            target deadline untuk mendapatkan scoping teknis serta estimasi
            biaya transparan sebelum pengerjaan dimulai.
          </article>
        </div>

        <div className="lg:col-span-7">
          <dl
            className="divide-y"
            style={{ borderColor: "var(--surface-border)" }}
          >
            {trustPillars.map((item) => (
              <div
                key={item.code}
                className="grid gap-2 py-5 first:pt-0 last:pb-0 sm:grid-cols-12 sm:items-baseline sm:gap-6"
                style={{ borderColor: "var(--surface-border)" }}
              >
                <dt className="sm:col-span-5">
                  <span
                    className="text-base font-semibold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {item.title}
                  </span>
                </dt>
                <dd
                  className="text-sm leading-relaxed sm:col-span-7"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {item.desc}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
