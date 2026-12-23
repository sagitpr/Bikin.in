import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { BrandLogo } from "@/components/ui/BrandLogo";

export function Footer() {
  return (
    <footer
      className="relative overflow-hidden theme-transition"
      style={{
        borderTop: "1px solid var(--surface-border)",
        color: "var(--text-secondary)",
      }}
    >
      <Image
        src="/assets/Background/tema-blue-footer.jpeg"
        alt=""
        fill
        sizes="100vw"
        draggable={false}
        aria-hidden="true"
        className="theme-bg-blue pointer-events-none select-none object-cover object-center transition-opacity duration-300"
      />
      <Image
        src="/assets/Background/tema-white-footer.jpeg"
        alt=""
        fill
        sizes="100vw"
        draggable={false}
        aria-hidden="true"
        className="theme-bg-white pointer-events-none select-none object-cover object-center transition-opacity duration-300"
      />
      <div
        aria-hidden="true"
        className="footer-top-fade pointer-events-none absolute inset-x-0 top-0 h-16 theme-transition"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-12 pb-24 md:py-12">
        <div className="grid gap-8 md:grid-cols-12 md:items-start">
          <div className="md:col-span-5">
            <Link
              href="/"
              aria-label="Beranda bikin.in"
              className="inline-flex items-center"
            >
              <BrandLogo />
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed">
              {siteConfig.description}
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 md:col-span-7">
            <div>
              <h2
                className="text-xs font-bold uppercase tracking-widest"
                style={{ color: "var(--text-primary)" }}
              >
                Kontak
              </h2>
              <ul className="mt-3 space-y-2.5 text-sm">
                <li>
                  <Link
                    href="/order"
                    className="inline-flex items-center gap-2 transition-opacity hover:opacity-80"
                    style={{ color: "var(--text-primary)" }}
                  >
                    <span>Form Contact &amp; Kirim Brief</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </li>
                <li>
                  <a
                    href={`mailto:${siteConfig.email}`}
                    className="inline-flex items-center gap-2.5 transition-opacity hover:opacity-80"
                  >
                    <Image
                      src="/assets/logos/Gmail_icon_(2020).svg"
                      alt=""
                      width={18}
                      height={14}
                      draggable={false}
                      aria-hidden="true"
                      className="pointer-events-none select-none h-3.5 w-[18px]"
                    />
                    <span>{siteConfig.email}</span>
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h2
                className="text-xs font-bold uppercase tracking-widest"
                style={{ color: "var(--text-primary)" }}
              >
                Ikuti Kami
              </h2>
              <ul className="mt-3 space-y-2.5 text-sm">
                <li>
                  <a
                    href={siteConfig.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram bikin.in"
                    className="inline-flex items-center gap-2.5 transition-opacity hover:opacity-80"
                    style={{ color: "var(--text-primary)" }}
                  >
                    <Image
                      src="/assets/logos/Instagram_logo_2022.svg"
                      alt=""
                      width={18}
                      height={18}
                      draggable={false}
                      aria-hidden="true"
                      className="pointer-events-none select-none h-[18px] w-[18px]"
                    />
                    <span>Instagram</span>
                  </a>
                </li>
                <li>
                  <a
                    href={siteConfig.tiktokUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="TikTok bikin.in"
                    className="inline-flex items-center gap-2.5 transition-opacity hover:opacity-80"
                    style={{ color: "var(--text-primary)" }}
                  >
                    <Image
                      src="/assets/logos/Tiktok_icon.svg"
                      alt=""
                      width={18}
                      height={18}
                      draggable={false}
                      aria-hidden="true"
                      className="pointer-events-none select-none h-[18px] w-[18px]"
                    />
                    <span>TikTok</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div
          className="mt-10 flex flex-col items-center justify-between gap-3 pt-6 text-xs sm:flex-row"
          style={{ borderTop: "1px solid var(--surface-border)" }}
        >
          <p>
            &copy; {new Date().getFullYear()} {siteConfig.name}. All rights
            reserved.
          </p>
          <Link href="/order" className="transition-opacity hover:opacity-80">
            Contact
          </Link>
        </div>
      </div>
    </footer>
  );
}
