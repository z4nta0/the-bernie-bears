


// #region Imports

import reaPluFun from '@vitejs/plugin-react'; // What: React Plugin Function. Why: Vite needs the React plugin to compile JSX. How: This is called first in the plugins array.


import { PHO_SIZ_OBJ as ABO_SIZ_OBJ } from './src/pages/about/photo-sizes.ts';     // What: About Sizes Object. Why: About's preload offers each copy by its true width. How: This holds the sizes of About's photos, renamed here since every page's sizes file exports the same name.
import { CAR_SIZ_STR                } from './src/pages/about/photo-sources.ts';   // What: Cartoon Sizes String. Why: About's preload has to pick the copy its image does. How: The preload gives it as its sizes.
import { defineConfig               } from 'vite';                                 // What: Define Config. Why: Vite's config helper passes the config through with its types. How: This wraps VIT_CON_OBJ.
import { PHO_SIZ_OBJ as HOM_SIZ_OBJ } from './src/pages/home/photo-sizes.ts';      // What: Home Sizes Object. Why: Home's preload offers each copy by its true width. How: This holds the sizes of Home's photos, renamed here since every page's sizes file exports the same name.
import { join                       } from 'node:path';                            // What: Join. Why: The raw pages are written beside the built index.html. How: This joins the build folder with each file's name.
import { POR_SIZ_STR                } from './src/pages/home/portrait-sources.ts'; // What: Portrait Sizes String. Why: Home's preload has to pick the copy its image does. How: The preload gives it as its sizes.
import { souSetFun                  } from './src/utils/source-set.ts';            // What: Source Set Function. Why: A preload has to offer the copies its page's image does. How: This writes each preload's source set.
import { writeFileSync              } from 'node:fs';                              // What: Write File Sync. Why: Each raw page is a file of the build. How: This writes it.


import type { Plugin } from 'vite'; // What: Plugin. Why: Each build step below is a Vite plugin. How: This types what each one returns, which types its hooks.
import type { Rollup } from 'vite'; // What: Rollup. Why: The raw pages load the files the build split out for them. How: This names the types of the bundle the build hands its plugins.

// #endregion Imports



/**
 * vite.config.ts = Vite Config
 *
 * @summary
 * The build and dev server config. It compiles React, reads CSS module class
 * names as camelCase keys, ships every imported asset as its own file rather
 * than a data URL, which the Content-Security-Policy would block, with a
 * source map beside each script, and, for production builds only, compacts
 * index.html, which Vite processes but never minifies, so the page's
 * comments, indentation, and JSON-LD whitespace stay out of what visitors
 * download. The built pages preload the main font, and a page whose largest
 * first paint is a photo preloads that too. Every page but Home gets a raw
 * page of its own, which loads that page's code early. It keeps the dev
 * server's file watcher off folders that hold no app code. Every other
 * setting stays at Vite's default, including copying the files in public/
 * (such as Netlify's _headers) into the build untouched.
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

const POR_PRE_REG = /<link\b(?=[^>]*\brel=['"]preload['"])(?=[^>]*\bas=['"]image['"])[^>]*>\n?/; // What: Portrait Preload Regular Expression. Why: Only the home page shows the portrait, so the other pages swap its preload for their own or for nothing. How: This matches the preload porPreFun adds and the line break after it.

const PRE_FON_ARR : string[] = [ 'nunito-latin-normal' ]; // What: Preload Font Array. Why: Nunito sets nearly every word a page first shows, and a font named only in the stylesheet arrives after that text has been drawn, so its lines wrap again and move (measured 2026-12-27 with Lighthouse on a throttled phone, whose layout shift fell from 0.053 to 0.002). Dancing Script is left out, since preloading it as well drew the page about 240ms later and moved nothing less. How: The font preload plugin preloads each built font file whose name opens with one listed here.

type PrePhoTyp = { namStr : string, sizObj : Record< string, { heiNum : number, widNum : number } >, sizStr : string }; // What: Preload Photo Type. Why: Every preloaded photo is described the same way. How: This names the photo's file name, the sizes of its page's photos, and its image's sizes.

const PRE_PHO_OBJ : Record< string, PrePhoTyp > = { // What: Preload Photo Object. Why: React adds a page's images only once its script has run, so the photo that is a page's largest first paint is otherwise found late. How: Each key is a page's folder in src/pages, and each row the photo that page preloads.


	about : { namStr : 'group-photo',   sizObj : ABO_SIZ_OBJ, sizStr : CAR_SIZ_STR }, // What: About Row. Why: The cartoon opens About's story, above it on a phone. How: This preloads it from About's raw page.
	home  : { namStr : 'portrait-both', sizObj : HOM_SIZ_OBJ, sizStr : POR_SIZ_STR }  // What: Home Row. Why: The portrait opens the hero. How: This preloads it from the built index.html.


};

const RAW_PAG_ARR : [ string, string ][] = [ [ '404', 'not-found' ], [ 'about', 'about' ], [ 'contact', 'contact' ], [ 'links', 'links' ] ]; // What: Raw Page Array. Why: Each page that loads its code as a file of its own has a raw page that asks for that file early. How: Each row pairs the raw page's name with the page's folder in src/pages, whose main file shares its name.

// #endregion Constants



// #region Helpers

// #region minHtmFun

/**
 * minHtmFun = Minify HTML Function
 *
 * @summary
 * Builds the Vite plugin that compacts the shipped index.html. Vite injects
 * the bundle's script and stylesheet tags into the page but otherwise ships
 * it as written, with every comment and indentation level the formatting
 * rules give it. For production builds only, this re-serializes the
 * page's JSON-LD on one line, which also fails the build if that JSON is
 * ever invalid, strips the page's HTML comments and the comment inside its
 * external script tag, trims every line, and drops blank lines. The
 * newlines between lines are kept, so text wrapped across lines keeps the
 * space between its words. It runs after Vite's own transforms, so the tags
 * Vite injects are compacted too. The dev server serves the page as written.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param void - This function takes no parameters.
 *
 * @returns The plugin object, for the config's plugins array.
 *
 * @example
 * ```ts
 * minHtmFun() // => { apply, name, transformIndexHtml }
 * ```
 *
*/

const minHtmFun = () : Plugin => ({ // What: Minify HTML Function. Why: index.html ships as written unless something minifies it. How: This returns a build-only Vite plugin that does.


	apply : 'build',               // What: Apply. Why: The dev server should serve the page as written. How: This runs the plugin only during npm run build.
	name  : 'minify-shipped-page', // What: Name. Why: Vite reports a plugin's warnings and errors under its name. How: This names the plugin.

	transformIndexHtml : { // What: Transform Index HTML Hook. Why: Vite processes index.html but doesn't minify it. How: This compacts the page after Vite's own changes.


		order : 'post', // What: Order. Why: The page should be compacted only after Vite has injected the bundle's script and stylesheet tags. How: This runs after Vite's own transforms.

		handler : ( htmTexStr ) => { // What: Handler. Why: This is the plugin's actual work. How: This compacts the structured data, strips comments, then drops indentation and blank lines.


			return htmTexStr                                                                               // What: Compacted Page Return. Why: Vite writes whatever this returns as the shipped page. How: This chains each compaction over the page's text.
				.replace( /(?<=<script type='application\/ld\+json'>)[\s\S]*?(?=<\/script>)/g, ( jsoTexStr ) => JSON.stringify( JSON.parse( jsoTexStr ) ) ) // What: JSON-LD Compaction. Why: Structured data reads the same without its indentation, and invalid JSON should stop the build rather than ship. How: This parses each JSON-LD script's contents and writes them back on one line.
				.replace( /(<script\b[^>]*\bsrc=[^>]*>)\s*(?:\/\*[\s\S]*?\*\/\s*)+(<\/script>)/g, '$1$2' ) // What: External Script Comment Strip. Why: An external script's only content is its comment. How: This empties the tag.
				.replace( /<!--[\s\S]*?-->/g, '' )                                                         // What: HTML Comment Strip. Why: Comments mean nothing to the browser. How: This removes every HTML comment.
				.split( '\n' )                                                                             // What: Line Split. Why: Indentation and blank lines are dropped line by line. How: This splits the page into lines.
				.map( ( linTexStr ) => linTexStr.trim() )                                                  // What: Indentation Trim. Why: Indentation means nothing to the browser. How: This trims each line.
				.filter( Boolean )                                                                         // What: Blank Line Filter. Why: Blank lines mean nothing to the browser. How: This drops every empty line.
				.join( '\n' );                                                                             // What: Line Join. Why: The page has to be one string again. How: This rejoins the remaining lines with newlines, which keep the spaces between words in wrapped text.


		}


	}


});

// #endregion minHtmFun



// #region fonPreFun

/**
 * fonPreFun = Font Preload Function
 *
 * @summary
 * Builds the Vite plugin that has the shipped page fetch the fonts its first
 * load uses alongside its stylesheet. The fonts are named only inside the
 * stylesheet, so the browser otherwise finds them only once the stylesheet
 * has arrived, a step later, and the text waits on them. For production
 * builds only, this adds a preload of each font PRE_FON_ARR names to the
 * page's head, in the CORS mode a font face fetches in, so the preload is the
 * copy the page uses. The raw pages start from this page, so they carry the
 * preloads too.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param void - This function takes no parameters.
 *
 * @returns The plugin object, for the config's plugins array.
 *
 * @example
 * ```ts
 * fonPreFun() // => { apply, name, transformIndexHtml }
 * ```
 *
*/

const fonPreFun = () : Plugin => ({ // What: Font Preload Function. Why: The text shouldn't wait for the stylesheet before its fonts start loading. How: This returns a build-only Vite plugin that preloads the first load's fonts from the page itself.


	apply : 'build',        // What: Apply. Why: Only a build knows the fonts' hashed names. How: This runs the plugin only during a production build.
	name  : 'font-preload', // What: Name. Why: Vite reports a plugin's warnings and errors under its name. How: This names the plugin.

	transformIndexHtml : ( htmTexStr, cotIndObj ) => ({ // What: Transform Index HTML Hook. Why: The preload belongs in the page's head. How: This keeps the page and adds a tag for each listed font in the bundle.


		html : htmTexStr, // What: HTML. Why: The page itself stays as it is. How: This hands it back unchanged.
		tags : Object.keys( cotIndObj.bundle ?? {} ).filter( ( bunFilStr ) => bunFilStr.endsWith( '.woff2' ) && PRE_FON_ARR.some( ( preFonStr ) => bunFilStr.startsWith( `assets/${ preFonStr }-` ) ) ).map( ( bunFilStr ) => ({ attrs : { as : 'font', crossorigin : '', href : `/${ bunFilStr }`, rel : 'preload', type : 'font/woff2' }, injectTo : 'head' as const, tag : 'link' }) ) // What: Tags. Why: Each font the first load uses should start loading with the page. How: This adds a preload link for each built font file a listed name opens, in the anonymous CORS mode a font face uses. // What: Type Assertion Note. Why: Vite's tag type takes only its named spots. How: The as const keeps 'head' a literal.


	})


});

// #endregion fonPreFun



// #region modTagFun

/**
 * modTagFun = Module Tag Function
 *
 * @summary
 * Builds the tags that have a raw page fetch the scripts and stylesheets its
 * page needs while the app's own script is still loading: the page's code,
 * split out by the build, and the shared code it imports. What the built
 * page already loads, the app's own script, what it imports, and their
 * stylesheets, is left out. A stylesheet is only fetched early here, not
 * applied, so it never holds up the first paint, and the app applies it when
 * it loads the page. The build stops if a module it's given has no script of
 * its own, so a renamed file can't quietly drop its tags.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param bunOutObj - Bundle Output Object: The bundle the build wrote.
 * @param modEndArr - Module End Array: The source files the page loads, each
 *                    as the end of its path.
 *
 * @returns The preload tags, one per line.
 *
 * @example
 * ```ts
 * modTagFun(bunOutObj, ['/src/pages/about/about.tsx']) // => '<link ...>'
 * ```
 *
*/

const modTagFun = ( bunOutObj : Rollup.OutputBundle, modEndArr : string[] ) : string => { // What: Module Tag Function. Why: A slow phone shouldn't wait for the app's script before fetching the page's own. How: This lists the page's scripts and stylesheets as preload tags.


	const chuOutArr = Object.values( bunOutObj ).filter( ( bunIteObj ) => bunIteObj.type === 'chunk' );                                                                                   // What: Chunk Output Array. Why: Only the bundle's scripts are walked. How: This keeps its chunks, each of which lists its own stylesheets.
	const entChuObj = chuOutArr.find( ( chuIteObj ) => chuIteObj.isEntry );                                                                                                               // What: Entry Chunk Object. Why: The built page already loads the app's own script. How: This finds it.
	const fouFilSet = new Set< string >( [ entChuObj?.fileName ?? '', ...entChuObj?.imports ?? [] ] );                                                                                    // What: Found File Set. Why: A script the page already loads, or one already listed, isn't listed again. How: This starts with the app's script and its imports.
	const appStySet = new Set( chuOutArr.flatMap( ( chuIteObj ) => fouFilSet.has( chuIteObj.fileName ) ? [ ...chuIteObj.viteMetadata?.importedCss ?? [] ] : [] ) );                       // What: App Style Set. Why: The built page already loads the app's own stylesheets. How: This gathers those of the app's script and its imports.
	const pagFilArr = chuOutArr.filter( ( chuIteObj ) => modEndArr.some( ( modEndStr ) => chuIteObj.facadeModuleId?.endsWith( modEndStr ) ) ).map( ( chuIteObj ) => chuIteObj.fileName ); // What: Page File Array. Why: The page's own files are where the walk starts. How: This finds the script built from each module.
	const styFilSet = new Set< string >();                                                                                                                                                // What: Style File Set. Why: Two scripts can share a stylesheet, which needs one tag. How: This gathers the page's stylesheets once each.

	const tagFilArr : string[] = []; // What: Tag File Array. Why: Each script the page needs gets one tag. How: This gathers their names.



	if ( pagFilArr.length !== modEndArr.length ) throw new Error( `The build should have a script of its own for each of ${ modEndArr.join( ', ' ) }, and has ${ pagFilArr.length }.` ); // What: Missing Script Guard. Why: A renamed page, or a changed split, would quietly drop the preloads. How: This stops the build, naming the modules.



	while ( pagFilArr.length > 0 ) { // What: Import Walk Loop. Why: A split-out script may import shared code split out beside it. How: This takes each script in turn, lists it, and queues what it imports.


		const chuFilStr = pagFilArr.pop()!; // What: Chunk File String. Why: Each script is handled once. How: This takes the next one. // What: Non-Null Note. Why: pop() allows undefined for an empty array. How: The loop runs only while the list holds a name.


		if ( fouFilSet.has( chuFilStr ) ) continue; // What: Seen Guard. Why: A script is listed once, and the app's own aren't listed. How: This skips one already found.



		const chuCurObj = chuOutArr.find( ( chuIteObj ) => chuIteObj.fileName === chuFilStr ); // What: Chunk Current Object. Why: The script's imports and stylesheets are needed too. How: This finds its chunk by its file name.


		fouFilSet.add( chuFilStr ); // What: Found Add Call. Why: The script shouldn't be listed twice. How: This marks it found.

		tagFilArr.push( chuFilStr );                   // What: Tag File Push. Why: The script gets a tag. How: This lists it.
		pagFilArr.push( ...chuCurObj?.imports ?? [] ); // What: Imports Push. Why: What the script imports is needed too. How: This queues its imports.


		for ( const styFilStr of chuCurObj?.viteMetadata?.importedCss ?? [] ) if ( !appStySet.has( styFilStr ) ) styFilSet.add( styFilStr ); // What: Style File Loop. Why: The page can't show until its stylesheets load too. How: This lists each one the app's own page doesn't already load.


	}



	return [ // What: Tags Return. Why: The tags go into the page's head. How: This builds a tag for each stylesheet and each script, in the CORS mode the app loads both in, so it reuses them, and joins them one per line.


		...Array.from( styFilSet, ( styFilStr ) => `<link rel='preload' as='style' crossorigin href='/${ styFilStr }'>` ), // What: Style Tags Spread. Why: Each stylesheet is fetched early. How: This builds a preload tag for each.
		...tagFilArr.map( ( tagFilStr ) => `<link rel='modulepreload' crossorigin href='/${ tagFilStr }'>` )               // What: Script Tags Spread. Why: Each script is fetched early. How: This builds a modulepreload tag for each.


	].join( '\n' );


};

// #endregion modTagFun



// #region phoTagFun

/**
 * phoTagFun = Photo Tag Function
 *
 * @summary
 * Builds the tag that has a page fetch its largest first photo while the
 * app's script is still loading, at high priority and offering the same
 * copies and sizes as the page's image. A page with no row in PRE_PHO_OBJ
 * gets no tag. The build stops if a copy is missing, so a renamed photo can't
 * quietly drop the preload.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param bunOutObj - Bundle Output Object: The bundle the build made.
 * @param pagFolStr - Page Folder String: The page's folder in src/pages.
 *
 * @returns The preload tag and a line break, or an empty string.
 *
 * @example
 * ```ts
 * phoTagFun(bunOutObj, 'about') // => "<link rel='preload' ...>\n"
 * ```
 *
*/

const phoTagFun = ( bunOutObj : Rollup.OutputBundle, pagFolStr : string ) : string => { // What: Photo Tag Function. Why: A page's largest photo shouldn't wait for the script before it starts loading. How: This finds the photo's built copies and writes their tag.


	const prePhoObj = PRE_PHO_OBJ[ pagFolStr ]; // What: Preload Photo Object. Why: Only some pages open on a photo. How: This is the page's row, if it has one.


	if ( !prePhoObj ) return ''; // What: No Photo Guard. Why: Most pages have no photo to preload. How: This returns no tag.



	const copEndArr = Object.keys( prePhoObj.sizObj ).filter( ( filNamStr ) => filNamStr.startsWith( prePhoObj.namStr ) ).map( ( filNamStr ) => filNamStr.slice( prePhoObj.namStr.length ) ); // What: Copy End Array. Why: The preload offers every copy the photo has. How: This keeps the sizes file's names that open with the photo's and takes each one's ending.

	const copUrlObj = Object.fromEntries( copEndArr.map( ( copEndStr ) => { // What: Copy URL Object. Why: Each copy's built name carries a hash. How: This pairs each ending with its copy's built address.


		const souPatStr = `src/pages/${ pagFolStr }/${ prePhoObj.namStr }${ copEndStr }.webp`;                                                                 // What: Source Path String. Why: The copy is found in the bundle by its path. How: This adds the copy's ending to the photo's name.
		const bunAssObj = Object.values( bunOutObj ).find( ( bunIteObj ) => bunIteObj.type === 'asset' && bunIteObj.originalFileNames.includes( souPatStr ) ); // What: Bundle Asset Object. Why: The preload names the built file. How: This finds the asset built from the copy.


		if ( !bunAssObj ) throw new Error( `The build should hold ${ souPatStr } for the page ${ pagFolStr } to preload, and doesn't.` ); // What: Missing Copy Guard. Why: A renamed copy would quietly drop the preload. How: This stops the build, naming the file and the page.



		return [ copEndStr, `/${ bunAssObj.fileName }` ]; // What: Copy Pair Return. Why: The page asks for the copy from the site's root. How: This returns the ending and the built file's address.


	} ) );



	return `<link rel='preload' as='image' type='image/webp' fetchpriority='high' href='${ copUrlObj[ '' ] }' imagesizes='${ prePhoObj.sizStr }' imagesrcset='${ souSetFun( prePhoObj.namStr, copUrlObj, prePhoObj.sizObj ) }'>\n`; // What: Tag Return. Why: The preload is reused only when it offers what the page's image does. How: This gives the image's copies, sizes, and priority, with the full copy for a browser that can't choose.


};

// #endregion phoTagFun



// #region porPreFun

/**
 * porPreFun = Portrait Preload Function
 *
 * @summary
 * Builds the Vite plugin that has the built home page fetch the hero's
 * portrait while the site's script is still loading, by adding phoTagFun's tag
 * for it to the page's head. It runs for production builds only.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param void - This function takes no parameters.
 *
 * @returns The plugin object, for the config's plugins array.
 *
 * @example
 * ```ts
 * porPreFun() // => { apply, name, transformIndexHtml }
 * ```
 *
*/

const porPreFun = () : Plugin => ({ // What: Portrait Preload Function. Why: The portrait shouldn't wait for the script before it starts loading. How: This returns a build-only Vite plugin that preloads it from the page itself.


	apply : 'build',            // What: Apply. Why: Only a build knows the photos' hashed names. How: This runs the plugin only during a production build.
	name  : 'portrait-preload', // What: Name. Why: Vite reports a plugin's warnings and errors under its name. How: This names the plugin.

	transformIndexHtml : ( htmTexStr, cotIndObj ) => htmTexStr.replace( '</head>', () => `${ phoTagFun( cotIndObj.bundle ?? {}, 'home' ) }</head>` ) // What: Transform Index HTML Hook. Why: The preload belongs in the page's head. How: This adds the portrait's tag at the head's end.


});

// #endregion porPreFun



// #region rawPagFun

/**
 * rawPagFun = Raw Pages Function
 *
 * @summary
 * Builds the Vite plugin that gives every page but Home a raw page of its
 * own, the 404 page included, which public/_redirects serves at that page's
 * address. Each is the built index.html with the home page's portrait preload
 * swapped for the page's own photo, or for nothing where it has none, plus
 * modTagFun's tags for the page's script and stylesheet. The app inside is
 * the same, so its router still shows the page the address names. The build
 * stops if index.html holds no portrait preload to take out.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param void - This function takes no parameters.
 *
 * @returns The plugin object, for the config's plugins array.
 *
 * @example
 * ```ts
 * rawPagFun() // => { apply, name, writeBundle }
 * ```
 *
*/

const rawPagFun = () : Plugin => ({ // What: Raw Pages Function. Why: A browser can only start early on the files a page's raw HTML names, and only Home should ask for the portrait. How: This returns a build-only Vite plugin that writes a raw page per page.


	apply : 'build',     // What: Apply. Why: The dev server writes no files. How: This runs the plugin only during a production build.
	name  : 'raw-pages', // What: Name. Why: Vite reports a plugin's warnings and errors under its name. How: This names the plugin.

	writeBundle : ( outOptObj, bunOutObj ) => { // What: Write Bundle Hook. Why: Each raw page copies the finished index.html, compacted and with its tags in place. How: This edits a copy of it for each page and writes it into the build folder.


		const indFilObj = bunOutObj[ 'index.html' ];                                     // What: Index File Object. Why: Every raw page starts from the built home page. How: This finds it in the bundle.
		const indHtmStr = indFilObj?.type === 'asset' ? String( indFilObj.source ) : ''; // What: Index HTML String. Why: The tags are edited as text. How: This reads the page, or an empty string if it's missing.


		if ( !POR_PRE_REG.test( indHtmStr ) ) throw new Error( "The built index.html should preload the portrait, for the other pages to swap out, and doesn't." ); // What: Missing Preload Guard. Why: A reworded tag would quietly stay in every raw page. How: This stops the build when the pattern finds nothing.



		for ( const [ rawNamStr, pagFolStr ] of RAW_PAG_ARR ) writeFileSync( join( outOptObj.dir ?? '', `${ rawNamStr }.html` ), indHtmStr.replace( POR_PRE_REG, () => phoTagFun( bunOutObj, pagFolStr ) ).replace( '</head>', `${ modTagFun( bunOutObj, [ `/src/pages/${ pagFolStr }/${ pagFolStr }.tsx` ] ) }\n</head>` ) ); // What: Raw Page Loop. Why: Netlify serves each file at its page's address. How: This swaps the portrait's preload for the page's own photo, if it has one, adds the page's files to a copy of index.html, and writes it beside it.


	}


});

// #endregion rawPagFun


const VIT_CON_OBJ = defineConfig({ // What: Vite Config Object. Why: Vite reads its whole configuration from this file's default export. How: This builds the config, including the plugins above.


	build   : { assetsInlineLimit : 0, sourcemap : true },                                 // What: Build. Why: The Content-Security-Policy in public/_headers allows images and fonts only from the site's own origin, which rules out the data URLs Vite would otherwise inline small files as, and a live error is easier to trace in readable source, which is public on GitHub already. How: This sets the inline limit to zero, so every imported asset ships as its own fingerprinted file, and writes a source map beside each script, which browsers fetch only for their developer tools.
	css     : { modules : { localsConvention : 'camelCaseOnly' } },                        // What: CSS. Why: CSS modules expose each class name as a camelCase key only, so a modifier class such as `.butBasAnc--primary` is read as cssModObj.butBasAncPrimary, per the CSS modules rules. How: This sets the locals convention.
	plugins : [ reaPluFun(), fonPreFun(), porPreFun(), minHtmFun(), rawPagFun() ],         // What: Plugins. Why: Vite builds the site through these plugins, in this order. How: This lists React, the font and portrait preloads, the page minifier, and the raw pages, which copy the page once it's compacted.
	server  : { watch : { ignored : [ '**/*.log', '**/dist/**', '**/tests/output/**' ] } } // What: Server. Why: A test run writes thousands of trace frames into the test output, which can keep a dev server watching the project busy. How: This keeps the file watcher off logs, the build, and the test output.


});

// #endregion Helpers



// #region Exports

export default VIT_CON_OBJ; // What: Default Export. Why: Vite reads its config from this file's default export. How: This exports VIT_CON_OBJ.

// #endregion Exports


