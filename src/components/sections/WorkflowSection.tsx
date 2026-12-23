const steps = [
  {
    step: "01",
    title: "Kirim Brief & Deadline",
    desc: "Sampaikan kebutuhan tugas, target fitur, atau topik konsultasi beserta tenggat waktunya.",
  },
  {
    step: "02",
    title: "Scoping & Estimasi PM",
    desc: "Project Manager memetakan ruang lingkup lalu mengirimkan estimasi biaya dan timeline yang jelas.",
  },
  {
    step: "03",
    title: "Eksekusi & QA Internal",
    desc: "Talent ahli mengerjakan proyek Anda, lalu hasilnya dicek ulang sebelum diserahkan.",
  },
  {
    step: "04",
    title: "Review, Revisi & Handover",
    desc: "Anda meninjau hasil akhir, mengajukan revisi sesuai kesepakatan, dan menerima file penuh.",
  },
];

export function WorkflowSection() {
  return (
    <section className="py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <p
            className="text-xs font-bold uppercase tracking-widest"
            style={{ color: "var(--accent-trace)" }}
          >
            Cara Kerja
          </p>
          <h2
            className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl"
            style={{ color: "var(--text-primary)" }}
          >
            Alur Kerja yang Jelas &amp; Terpantau
          </h2>
          <p
            className="mt-2 text-sm sm:text-base"
            style={{ color: "var(--text-secondary)" }}
          >
            Dari pengiriman brief hingga serah terima hasil akhir dalam empat tahap terstruktur.
          </p>
        </div>

        <div className="relative mt-12">
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-5 left-0 right-0 h-px"
            style={{ backgroundColor: "var(--surface-border)" }}
          />

          <ol
            className="relative grid grid-cols-1 gap-8 border-l pl-6 md:grid-cols-4 md:gap-8 md:border-l-0 md:pl-0"
            style={{ borderColor: "var(--surface-border)" }}
          >
            {steps.map((item) => (
              <li key={item.step} className="relative">
                <div className="flex items-center gap-3 md:block">
                  <span
                    className="relative z-10 inline-flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold shadow-sm"
                    style={{
                      backgroundColor: "var(--cta-bg)",
                      color: "var(--cta-text)",
                    }}
                  >
                    {item.step}
                  </span>
                </div>
                <h3
                  className="mt-3 md:mt-5 text-base font-bold"
                  style={{ color: "var(--text-primary)" }}
                >
                  {item.title}
                </h3>
                <p
                  className="mt-2 text-sm leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {item.desc}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
