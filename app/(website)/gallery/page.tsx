import type { Metadata } from "next";
import { getPublicSettings } from "@/services/settings.service";
import { IMAGES } from "@/lib/constants";
import { PageHero } from "@/components/website/PageHero";
import { Gallery } from "@/components/website/home/Gallery";
import { CallToAction } from "@/components/website/home/CallToAction";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Photos from Stitch and Style Academy and Boutique, Paonta Sahib — our classes, sewing studio, celebrations, certificate ceremonies and boutique.",
};

export default async function GalleryPage() {
  const s = await getPublicSettings();
  return (
    <>
      <PageHero
        eyebrow="Gallery"
        title="Life at Stitch & Style"
        description="Our classes, sewing studio, celebrations, certificate days and the boutique in Shubhkhera, Paonta Sahib."
        image={IMAGES.annualFunction5}
      />
      {s.gallery.length > 0 ? (
        <Gallery images={s.gallery} showHeading={false} />
      ) : (
        <p className="container-lux py-24 text-center text-charcoal-500">Photos will be added soon.</p>
      )}
      <div className="pt-24">
        <CallToAction />
      </div>
    </>
  );
}
