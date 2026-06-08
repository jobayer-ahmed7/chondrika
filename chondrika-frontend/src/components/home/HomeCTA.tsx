import { FB_PAGE_Link } from '@/constants/links'
import { Sparkles } from 'lucide-react'
import React from 'react'

const HomeCTA = () => {
  return (
   <section className="bg-primary px-4 py-14 text-center text-primary-foreground">
           <div className="mx-auto max-w-lg space-y-4">
             <Sparkles className="mx-auto text-secondary" size={28} />
             <h2 className="font-serif text-3xl font-light">Ready to Order?</h2>
             <p className="font-sans text-sm text-primary-foreground/70">
               Browse our collection and message us directly on Facebook.
               We&apos;re happy to help you find the perfect saree.
             </p>
             <a
               href={FB_PAGE_Link}
               target="_blank"
               rel="noopener noreferrer"
               className="inline-flex items-center gap-2 rounded-full bg-secondary px-7 py-3 font-sans text-sm font-bold text-secondary-foreground shadow-md transition hover:opacity-90"
             >
               {/* <Facebook size={16} /> */}
               Message Us on Facebook
             </a>
           </div>
         </section>
  )
}

export default HomeCTA