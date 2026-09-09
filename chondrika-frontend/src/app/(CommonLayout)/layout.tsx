import Footer from "@/components/shared/Footer";
import MetaPixel from "@/components/shared/MetaPixel";
import Navbar from "@/components/shared/Navbar";
import { authOptions } from "@/utils/authOptions";
import { GoogleTagManager } from "@next/third-parties/google";
import { getServerSession } from "next-auth";

const CommonLayout = async ({children}: {children: React.ReactNode}) => {

  const session = await getServerSession(authOptions)

  return (
    <>
    <Navbar session={session}/>
     <main className="min-h-screen">
      {process.env.NEXT_PUBLIC_GTM_ID && (
                <GoogleTagManager gtmId={process.env.NEXT_PUBLIC_GTM_ID} />
              )}
              <MetaPixel />
         {children}
     </main>
     <Footer/>
    </>
  ) 
}

export default CommonLayout;