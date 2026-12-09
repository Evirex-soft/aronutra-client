const FLAVOR_IMAGE_MAP: Array<[RegExp, string]> = [
  [/acacia/i, "/images/products/acacia.png"],
  [/ajwain/i, "/images/products/ajwain.png"],
  [/berry/i, "/images/products/berry.png"],
  [/eucal/i, "/images/products/eucalyptus.png"],
  [/fennel/i, "/images/products/fennel.png"],
  [/herb/i, "/images/products/herbs.png"],
  [/lychee|litchi/i, "/images/products/lychee.png"],
  [/multi\s*-?\s*flora/i, "/images/products/multiflora.png"],
  [/mustard/i, "/images/products/mustard.png"],
  [/sesame/i, "/images/products/sesame.png"],
  [/thulasi|tulsi/i, "/images/products/thulasi.png"],
  [/wayanad/i, "/images/products/wayanad.png"],
];

/**
 * Resolves a reliable local fallback image from /public/images/
 * based on product type, name, or slug when remote storage fails.
 */
export function getLocalProductFallback(product: {
  name?: string;
  slug?: string;
  productType?: string;
}): string {
  const haystack = `${product.name || ""} ${product.slug || ""}`;

  for (const [pattern, path] of FLAVOR_IMAGE_MAP) {
    if (pattern.test(haystack)) {
      return path;
    }
  }

  if (
    product.productType === "PACKAGE" ||
    /combo|box|pack|discovery|collection/i.test(haystack)
  ) {
    return "/images/packet.webp";
  }

  return "/images/products/wayanad.png";
}
