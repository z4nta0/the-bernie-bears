


/**
 * source-set.ts = Source Set Helper
 *
 * @summary
 * The helper that writes an image's copies the way a browser reads them, so an
 * image in a page and a preload in its raw HTML can offer the same list.
 *
 * Sections:
 *  - Types
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Types

type CopUrlTyp = Record< string, string >;             // What: Copy URL Type. Why: A photo's copies are told apart by the ending each file name takes. How: This keys each copy's address by its ending, an empty string for the full copy.
type CopWidTyp = Record< string, { widNum : number } >; // What: Copy Width Type. Why: Each copy is offered by its true width. How: This keys each photo's size, of which only the width is read, by its file name.

// #endregion Types



// #region Helpers

// #region souSetFun

/**
 * souSetFun = Source Set Function
 *
 * @summary
 * Lists a photo's copies by their widths in pixels, the form an image's
 * srcset and a preload's imagesrcset share. Every copy has to have a row in
 * the sizes it's given, keyed by the photo's name and the copy's ending.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param phoNamStr - Photo Name String: The photo's file name, without a
 *                    copy's ending or the extension.
 * @param copUrlObj - Copy URL Object: Each copy's address, keyed by its
 *                    ending.
 * @param copWidObj - Copy Width Object: The size of each copy, keyed by its
 *                    file name.
 *
 * @returns The copies' addresses and widths, separated by commas.
 *
 * @example
 * ```ts
 * souSetFun('lilah', { '' : '/l.webp', '-small' : '/s.webp' }, PHO_SIZ_OBJ)
 * // => '/l.webp 390w, /s.webp 132w'
 * ```
 *
*/

function souSetFun ( phoNamStr : string, copUrlObj : CopUrlTyp, copWidObj : CopWidTyp ) : string {


	return Object.entries( copUrlObj ).map( ( [ copEndStr, copUrlStr ] ) => `${ copUrlStr } ${ copWidObj[ `${ phoNamStr }${ copEndStr }` ].widNum }w` ).join( ', ' ); // What: Source Set Return. Why: The browser reads each copy as an address and a width. How: This looks each copy's width up by its file name and joins the copies in the order given.


}

// #endregion souSetFun

// #endregion Helpers



// #region Exports

export { souSetFun }; // What: Named Export. Why: The pages' images and the build's preloads describe their copies the same way. How: This exports the source set writer.

// #endregion Exports


