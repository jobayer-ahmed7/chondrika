
import ContactSection from "@/components/home/ContactSection";
import FeaturedCombo from "@/components/home/FeaturedCombo";
import HeroSection from "@/components/home/HeroSection";
import HowToOrder from "@/components/home/HowToOrder";

const HomePage = () => {
  return (
    <div>
      <HeroSection />
      <FeaturedCombo />
      <ContactSection />
      <HowToOrder />
    </div>
  );
};

export default HomePage;
