import { getPublicSettings } from "@/services/settings.service";
import { Hero } from "@/components/website/home/Hero";
import { Marquee } from "@/components/website/home/Marquee";
import { Intro } from "@/components/website/home/Intro";
import { Services } from "@/components/website/home/Services";
import { WhyChooseUs } from "@/components/website/home/WhyChooseUs";
import { Courses } from "@/components/website/home/Courses";
import { Achievements } from "@/components/website/home/Achievements";
import { Gallery } from "@/components/website/home/Gallery";
import { Testimonials } from "@/components/website/home/Testimonials";
import { CallToAction } from "@/components/website/home/CallToAction";
import { BusinessHours, ContactCards } from "@/components/website/ContactInfo";
import { SectionHeading } from "@/components/website/SectionHeading";

export default async function HomePage() {
  const settings = await getPublicSettings();
  return (
    <>
      <Hero settings={settings} />
      <Marquee />
      <Intro settings={settings} />
      <Services />
      <WhyChooseUs />
      <Courses courses={settings.courses} />
      <Achievements achievements={settings.achievements} stats={settings.stats} />
      <Gallery images={settings.gallery} limit={8} moreHref="/gallery" />
      <Testimonials testimonials={settings.testimonials} />
      <CallToAction />
      <section className="pb-24 sm:pb-32">
        <div className="container-lux grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading align="left" eyebrow="Get in touch" title={<>We&apos;d love to <em className="text-burgundy-700">hear from you</em></>} description="Questions about admissions, a custom outfit or an alteration? Reach us the way that suits you." />
          </div>
          <div className="space-y-4 lg:col-span-8">
            <ContactCards settings={settings} />
            <BusinessHours hours={settings.businessHours} />
          </div>
        </div>
      </section>
    </>
  );
}
