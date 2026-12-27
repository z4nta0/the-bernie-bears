


/**
 * portrait-sources.ts = Portrait Sources
 *
 * @summary
 * How wide the hero draws its portrait, which the page's image and the
 * preload in the built page both give the browser as their sizes, since a
 * preload that says anything different has the browser fetch a second copy.
 * The file imports no images, since vite.config.ts loads it outside the app,
 * where one can't be imported.
 *
 * Sections:
 *  - Constants
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const POR_SIZ_STR = '(max-width: 880px) 14.7823rem, 345px'; // What: Portrait Sizes String. Why: The browser picks a copy before the stylesheet has laid the page out, so it has to be told how wide the portrait is drawn. How: This gives the stacked hero's portrait, about 236.5px, in the rem a sizes list reads, the browser's own default text size rather than the page's 11px root, and the two-column hero's at its widest, about 345px. The portrait is drawn a little narrower on the smallest phones and on screens under about 1,433px, where the browser still picks the copy it would have.

// #endregion Constants



// #region Exports

export { POR_SIZ_STR }; // What: Named Export. Why: The page's image and the build's preload read the same widths. How: This exports them.

// #endregion Exports


