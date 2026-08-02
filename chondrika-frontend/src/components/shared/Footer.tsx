import { FacebookIcon, InstagramIcon, TiktokIcon, WhatsappIcon } from "@/assets/icons";
import Image from "next/image";

const Footer = () => {
  const links = ["কালেকশন", "অর্ডার করুন", "যোগাযোগ", "রিটার্ন পলিসি"];

  return (
    <div className="bg-primary ">
      <footer className="container mx-auto flex flex-wrap items-center justify-center lg:justify-between gap-5 border-t border-secondary/15 px-8 py-7 pb-5">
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
        <a href="https://www.facebook.com/ChondrikaOfficial" target="_blank" rel="noopener noreferrer">
          <FacebookIcon className="text-primary-foreground/40 transition-colors hover:text-secondary"/>
        </a>
        {/* Instagram */}
        <a href="https://www.instagram.com/chondrikaofficial" target="_blank" rel="noopener noreferrer">
          <InstagramIcon className="text-primary-foreground/40 transition-colors hover:text-secondary"/>
        </a>
        {/* Tiktok */}
        <a href="https://www.tiktok.com/@chondrikaofficial" target="_blank" rel="noopener noreferrer">
          <TiktokIcon className="text-primary-foreground/40 transition-colors hover:text-secondary"/>
        </a>
        {/* WhatsApp */}
        <a href="https://wa.me/8801571082103" target="_blank" rel="noopener noreferrer">
          <WhatsappIcon className="text-primary-foreground/40 transition-colors hover:text-secondary"/>
        </a>
      </div>
    </footer>
  <div className="flex justify-center items-center text-sm ">
      <a className="text-secondary mb-3" target="_blank" rel="noopener noreferrer" href="https://www.jobayerahmed.com/">Developed by Jobayer Ahmed</a>
    </div>
    </div>
  );
}

export default Footer
