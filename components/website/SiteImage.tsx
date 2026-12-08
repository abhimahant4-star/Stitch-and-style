import Image, { type ImageProps } from "next/image";

const OPTIMIZED_HOSTS = ["images.unsplash.com", "res.cloudinary.com"];

/** Uses next/image for known hosts and a plain <img> for any other admin-provided URL. */
export function SiteImage({ src, alt, className, fill, sizes, priority, width, height }: Omit<ImageProps, "src"> & { src: string }) {
  let optimized = false;
  try {
    optimized = OPTIMIZED_HOSTS.includes(new URL(src).hostname);
  } catch {
    optimized = src.startsWith("/");
  }
  if (optimized) {
    return <Image src={src} alt={alt} className={className} fill={fill} sizes={sizes} priority={priority} width={width} height={height} />;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      className={fill ? `absolute inset-0 h-full w-full ${className ?? ""}` : className}
      width={typeof width === "number" ? width : undefined}
      height={typeof height === "number" ? height : undefined}
    />
  );
}
