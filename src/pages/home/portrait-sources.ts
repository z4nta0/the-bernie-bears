


// #region Imports

import { PHO_SIZ_OBJ } from './photo-sizes.ts'; // What: Photo Sizes Object. Why: Each copy is offered by its true width. How: porSetFun looks each copy's width up by its file name.

// #endregion Imports



/**
 * portrait-sources.ts = Portrait Sources
 *
 * @summary
 * How the hero's portrait offers its copies to the browser: the width it's
 * drawn at, and the list that offers the copies by width. The page's image
 * and the preload in the built page both read them from here, since a preload
 * that offers anything different has the browser fetch a second copy. The file
 * imports no images, since vite.config.ts loads it outside the app, where one
 * can't be imported.
 *
 * Sections:
 *  - Constants
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const POR_SIZ_STR = '(max-width: 880px) 14.7823rem, 345px'; // What: Portrait Sizes String. Why: The browser picks a copy before the stylesheet has laid the page out, so it has to be told how wide the portrait is drawn. How: This gives the stacked hero's portrait, about 236.5px, in the rem a sizes list reads, the browser's own default text size rather than the page's 11px root, and the two-column hero's at its widest, about 345px. The portrait is drawn a little narrower on the smallest phones and on screens under about 1,433px, where the browser still picks the copy it would have.

// #endregion Constants



// #region Helpers

// #region porSetFun

/**
 * porSetFun = Portrait Set Function
 *
 * @summary
 * Lists the portrait's three copies by their widths in pixels, the form an
 * image's srcset and a preload's imagesrcset share.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param smaUrlStr - Small URL String: The small copy's address.
 * @param medUrlStr - Medium URL String: The medium copy's address.
 * @param larUrlStr - Large URL String: The full copy's address.
 *
 * @returns The copies' addresses and widths, separated by commas.
 *
 * @example
 * ```ts
 * porSetFun('/s.webp', '/m.webp', '/l.webp')
 * // => '/s.webp 424w, /m.webp 720w, /l.webp 1035w'
 * ```
 *
*/

function porSetFun ( smaUrlStr : string, medUrlStr : string, larUrlStr : string ) : string {


	return `${ smaUrlStr } ${ PHO_SIZ_OBJ[ 'portrait-both-small' ].widNum }w, ${ medUrlStr } ${ PHO_SIZ_OBJ[ 'portrait-both-medium' ].widNum }w, ${ larUrlStr } ${ PHO_SIZ_OBJ[ 'portrait-both' ].widNum }w`; // What: Source Set Return. Why: The browser reads each copy as an address and a width. How: This joins the copies, smallest first.


}

// #endregion porSetFun

// #endregion Helpers



// #region Exports

export { POR_SIZ_STR, porSetFun }; // What: Named Exports. Why: The page's image and the build's preload describe the copies the same way. How: This exports the drawn widths and the srcset writer.

// #endregion Exports


