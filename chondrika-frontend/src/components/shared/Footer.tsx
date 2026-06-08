import { FB_PAGE_Link } from '@/constants/links'
import React from 'react'

const Footer = () => {
  return (
    <footer className="border-t border-border bg-card px-4 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 text-center sm:flex-row sm:justify-between">
          <div className="flex gap-4">
            <a
              href={FB_PAGE_Link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 font-sans text-xs text-muted-foreground hover:text-foreground transition"
            >
              {/* <Facebook size={13} /> */} Facebook
            </a>
            <a
              href="https://www.instagram.com/chondrikaofficial"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 font-sans text-xs text-muted-foreground hover:text-foreground transition"
            >
              {/* <Instagram size={13} /> */} Instagram
            </a>
            <a
              href="https://wa.me/8801571082103"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 font-sans text-xs text-muted-foreground hover:text-foreground transition"
            >
              WhatsApp
            </a>
          </div>

          <div>
            <p className="font-sans text-sm font-semibold tracking-widest text-foreground">
              CHONDRIKA
            </p>
            <p className="font-serif text-sm text-muted-foreground">
              চন্দ্রিকা —{" "}
              <a
                href="https://jobayerahmed.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                Developed by Jobayer Ahmed
              </a>{" "}
            </p>
          </div>

          <p className="font-sans text-xs text-muted-foreground">
            © 2025 Chondrika. All rights reserved.
          </p>
        </div>
      </footer>
  )
}

export default Footer