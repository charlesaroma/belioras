/**
 * A faint BELIORAS mark across product photos, drawn by ImageKit from the
 * image address, so the originals stay untouched and nothing is re-uploaded.
 * A screenshot or saved copy still carries the name.
 *
 * Applied where photos are shown in the shop, never in the data: the
 * dashboard edits the same products, and a marked address must never be
 * saved back. Share previews, the sitemap and structured data keep the
 * originals, since Google Shopping and social networks penalise watermarks.
 *
 * The mark: warm grey at half strength, an eighth of the photo's width,
 * centred. It reads on white product shots and on darker scenes alike.
 */
const MARK = "l-text,i-BELIORAS,fs-bw_div_8,co-8C8279,al-5,lfo-center,l-end";

// Product photos only: banners, brand and model photos live in other folders.
const PRODUCT_PHOTO = /^https:\/\/ik\.imagekit\.io\/[^/]+\/belioras\/products\//;

export function watermarked(url) {
  if (typeof url !== "string" || !PRODUCT_PHOTO.test(url)) return url;
  try {
    const u = new URL(url);
    const tr = u.searchParams.get("tr");
    if (tr?.includes("i-BELIORAS")) return url;
    u.searchParams.set("tr", tr ? `${tr}:${MARK}` : MARK);
    // ImageKit reads the commas and colons literally; keep them unescaped.
    return u.toString().replace(/%2C/gi, ",").replace(/%3A/gi, ":");
  } catch {
    return url;
  }
}
