import { brand, contact, nav, services } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-ink">
      <div className="mx-auto grid w-full max-w-[1500px] gap-12 px-5 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-10">
        <div>
          <p className="flex items-center gap-3">
            <span aria-hidden className="block size-3 bg-signal" />
            <span className="display text-xl">{brand.short}</span>
          </p>
          <p className="copy mt-5 max-w-xs">{brand.tagline}</p>
        </div>

        <div>
          <p className="eyebrow">Quick links</p>
          <ul className="mt-4">
            {nav.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="flex min-h-11 items-center text-paper/80 transition-colors duration-300 hover:text-signal"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="eyebrow">Services</p>
          <ul className="mt-4">
            {services.map((s) => (
              <li key={s.id}>
                <a
                  href="#services"
                  className="flex min-h-11 items-center text-paper/80 transition-colors duration-300 hover:text-signal"
                >
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="eyebrow">Contact</p>
          <ul className="mt-4 space-y-1 text-paper/80">
            <li>
              <a
                href={`mailto:${contact.email}`}
                className="flex min-h-11 items-center transition-colors duration-300 hover:text-signal"
              >
                {contact.email}
              </a>
            </li>
            <li>
              <a
                href={`tel:${contact.phone.replace(/\s/g, "")}`}
                className="flex min-h-11 items-center transition-colors duration-300 hover:text-signal"
              >
                {contact.phone}
              </a>
            </li>
            <li className="copy pt-2">{contact.address}</li>
            <li className="copy">{contact.hours}</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line px-5 py-6 md:px-10">
        <div className="mono mx-auto flex max-w-[1500px] flex-col gap-2 text-steel sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {brand.name}. Demo content.</p>
          <p>
            Photos{" "}
            <a
              href="https://unsplash.com/license"
              className="underline decoration-line underline-offset-4 transition-colors hover:text-signal"
            >
              Unsplash License
            </a>
            · Ship model CC0
          </p>
        </div>
      </div>
    </footer>
  );
}
