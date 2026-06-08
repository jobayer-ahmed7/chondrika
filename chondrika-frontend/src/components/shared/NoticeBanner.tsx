import { FB_PAGE_Link } from '@/constants/links'
import { MessageCircle } from 'lucide-react'

const NoticeBanner = () => {
  return (
    <div className="bg-secondary px-4 py-3 text-center text-secondary-foreground">
        <p className="font-sans text-sm font-medium">
          <MessageCircle className="mr-1.5 inline-block" size={14} />
          To place an order, simply message us on Facebook — we reply within
          hours!
          <a
            href={FB_PAGE_Link}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-2 underline underline-offset-2 hover:opacity-75"
          >
            Message Now →
          </a>
        </p>
      </div>
  )
}

export default NoticeBanner