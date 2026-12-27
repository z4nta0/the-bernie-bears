


/**
 * photo-sources.ts = Photo Sources
 *
 * @summary
 * How wide the About page draws its photos, which each image gives the
 * browser as its sizes so it can pick a copy. The cartoon's is also read by
 * the preload in the page's raw HTML, since a preload that says anything
 * different has the browser fetch a second copy. The widths are in the rem a
 * sizes list reads, the browser's own default text size rather than the page's
 * 11px root. The file imports no images, since vite.config.ts loads it outside
 * the app, where one can't be imported.
 *
 * Sections:
 *  - Constants
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const CAR_SIZ_STR = '18.9432rem'; // What: Cartoon Sizes String. Why: The browser picks a copy before the stylesheet has laid the page out, so it has to be told how wide the cartoon is drawn. How: This is its width of about 303px. On phones under about 370px wide it's drawn a little narrower.
const SIS_SIZ_STR = '8.1184rem';  // What: Sister Sizes String. Why: The browser picks a copy before the stylesheet has laid the page out, so it has to be told how wide a sister's photo is drawn. How: This is the round photos' width of about 130px.

// #endregion Constants



// #region Exports

export { CAR_SIZ_STR, SIS_SIZ_STR }; // What: Named Exports. Why: The page's images and the build's preload read the same widths. How: This exports the cartoon's and the sisters'.

// #endregion Exports


