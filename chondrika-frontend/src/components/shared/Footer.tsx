import Image from "next/image";

const Footer = () => {
  const links = ["কালেকশন", "অর্ডার করুন", "যোগাযোগ", "রিটার্ন পলিসি"];

  return (
    <div className="bg-primary">
      <footer className="container mx-auto flex flex-wrap items-center justify-between gap-5 border-t border-secondary/15 px-8 py-7 pb-5">
      <div className="flex items-center gap-2">
        <Image
          src="/logo.png"
          className="rounded-full"
          alt="Chondrika Logo"
          width={40}
          height={40}
        />
        <p className="font-sans text-lg font-semibold text-secondary">চন্দ্রিকা</p>     
      </div>
      <div className="flex flex-wrap gap-5.5">
        {links.map((l) => (
          <button key={l} className="cursor-pointer border-none bg-none font-sans text-[11px] text-primary-foreground/45 transition-colors hover:text-secondary">
            {l}
          </button>
        ))}
      </div>
      <div className="flex gap-3.5">
        {/* Facebook */}
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-primary-foreground/40 transition-colors hover:text-secondary" aria-label="Facebook">
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
        {/* Instagram */}
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-primary-foreground/40 transition-colors hover:text-secondary" aria-label="Instagram">
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none" />
        </svg>
      </div>
    </footer>
    </div>
  );
}

export default Footer
