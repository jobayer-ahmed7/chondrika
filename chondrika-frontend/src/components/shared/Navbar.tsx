import { FB_PAGE_Link } from '@/constants/links'
import Image from 'next/image'

const Navbar = () => {
  return (
   <header className="sticky top-0 z-50 border-b border-border bg-primary text-primary-foreground shadow-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-secondary-foreground font-serif text-lg font-bold">
              <Image
                src="/nav_logo.png"
                alt="Chondrika Logo"
                width={36}
                height={36}
                className="rounded-full"
              />
            </div>
            <div>
              <p className="font-sans text-base font-semibold tracking-widest">
                CHONDRIKA
              </p>
              <p className="font-serif text-[10px] text-primary-foreground/60 -mt-0.5">
                চন্দ্রিকা
              </p>
            </div>
          </div>
          <a
            href={FB_PAGE_Link}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-full bg-secondary px-4 py-1.5 text-secondary-foreground text-xs font-semibold transition hover:opacity-90"
          >
            {/* <Facebook size={13} /> */}
            Follow Us
          </a>
        </div>
      </header>
  )
}

export default Navbar