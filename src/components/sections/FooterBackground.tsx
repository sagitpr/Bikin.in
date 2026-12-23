import Image from "next/image";

export function FooterBackground() {
  return (
    <>
      <Image
        src="/assets/Background/background-footer-blue.jpeg"
        alt=""
        fill
        sizes="100vw"
        draggable={false}
        aria-hidden="true"
        className="theme-bg-blue pointer-events-none select-none object-cover object-center transition-opacity duration-300"
      />
      <Image
        src="/assets/Background/background-footer-white.jpeg"
        alt=""
        fill
        sizes="100vw"
        draggable={false}
        aria-hidden="true"
        className="theme-bg-white pointer-events-none select-none object-cover object-center transition-opacity duration-300"
      />
    </>
  );
}
