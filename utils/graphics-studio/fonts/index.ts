// Makes the browser load the studio's fonts before anything is drawn. A canvas draws with a fallback font
// when the real one hasn't arrived yet, and a library thumbnail is drawn only once.

import { Artwork } from "@/utils/graphics-studio/art";

// Every canvas font of the Brands, Sports and Partner Offers artwork (declared in studio.css).
export function loadArtworkFonts(): Promise<unknown> {
  return Promise.all([...Object.values(Artwork.faces), "POBody"].map((font) => document.fonts.load("20px " + font)));
}
