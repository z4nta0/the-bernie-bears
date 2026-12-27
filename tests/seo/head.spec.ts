


// #region Imports

import { expect      } from '@playwright/test';                // What: Expect. Why: Each check passes only when the page says what it should. How: This asserts on what each check reads.
import { opePagFun   } from '../support/states.ts';            // What: Open Page Function. Why: Every page but Home renders its head tags once its own code has loaded. How: This loads a path and waits for its page.
import { SOC_PRO_ARR } from '../../src/ui/social-profiles.ts'; // What: Social Profile Array. Why: llms.txt lists the girls' profiles. How: The summary test compares its links with them.
import { test        } from '@playwright/test';                // What: Test. Why: Each page and each file is its own test. How: This declares them.


import type { Page } from '@playwright/test'; // What: Page. Why: The head helper reads a Playwright page. How: This types its page parameter.

// #endregion Imports



/**
 * head.spec.ts = Head Spec
 *
 * @summary
 * Checks the site's SEO setup in whichever engine the project runs. The site
 * is tertiary to the brand's main site, theberniebears.com, so only Home and
 * Social Links are indexed: each has its own title, a description of 120 to
 * 125 characters, and one canonical address on this domain. About, Contact,
 * and the 404 page carry noindex and no canonical link. Every page has exactly
 * one description, index.html's, which Social Links swaps for its own, names
 * the brand as its author, and has one h1, and moving between pages swaps the
 * tags rather than piling them up. The raw page, read without running the
 * site's script the way link checkers read it, carries the home page's full
 * title and description. The structured data describes this site as a WebSite
 * published by The Bernie Bears, whose home is the main site, with the six
 * profiles the Social Links page links to and the email the Contact page
 * offers. The social preview tags are complete, use absolute addresses, and
 * match the home page's title and description, beside the brand's theme color;
 * the card they point at is a 1,200x630 JPEG under 300 KB; and every icon the
 * head links to is served, the PNGs at the size their links promise.
 * robots.txt lets every crawler in and names the sitemap, which lists Home and
 * Social Links alone. llms.txt sums up the site and links those two pages and
 * the profiles, and the built rules answer every address in /.well-known/ with
 * a 404 ahead of the catch-all.
 *
 * Sections:
 *  - Constants
 *  - Helpers
 *  - Module Init
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const HOM_DES_STR = 'Meet Lilah and Norah, two Bernese Mountain Dog sisters sharing bear hugs, silly videos, and fluffy fun. Come follow along!'; // What: Home Description String. Why: The raw page and the social tags carry the home page's description, and Social Links has to show its own instead. How: This is the description index.html carries.
const LIV_URL_STR = 'https://theberniebears.dog/';                                                                                                // What: Live URL String. Why: The checks compare the addresses the pages give with the live address. How: This is the site's production root.
const MAI_URL_STR = 'https://theberniebears.com/';                                                                                                // What: Main URL String. Why: The structured data has to send search engines to the brand's main site. How: This is the main site's root.
const PRE_URL_STR = 'http://localhost:5203'; // What: Preview URL String. Why: Link scrapers read the shipped page, which the build minifies, so the raw page is read from the build rather than the dev server. How: This is the address the preview server answers on.



// #region PAG_HEA_ARR

/**
 * PAG_HEA_ARR = Page Head Array
 *
 * @summary
 * What each page's head should say. Every row shares one shape, so its fields
 * carry no comments of their own:
 *
 * - `canStr` (String or null): Canonical String, the page's canonical
 *   address, or null for a page that carries noindex and no canonical link.
 *
 * - `patStr` (String): Path String, the address the page is loaded from.
 *
 * - `titStr` (String): Title String, the page's exact title.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const PAG_HEA_ARR = [ // What: Page Head Array. Why: Every page's head is checked against what it should say. How: Each row names one page, its title, and its canonical address or null.


	{ // What: Home Head Row. Why: Home is indexed and carries index.html's description. How: This pairs its path with its title and canonical address.


		canStr : LIV_URL_STR,
		patStr : '/',
		titStr : 'Lilah & Norah, the Bernie Bears | Bernese Mountain Dogs'


	},

	{ // What: Social Links Head Row. Why: Social Links is indexed with a description of its own. How: This pairs its path with its title and canonical address.


		canStr : `${ LIV_URL_STR }links`,
		patStr : '/links',
		titStr : 'Follow Lilah & Norah | The Bernie Bears'


	},

	{ // What: About Head Row. Why: About overlaps the main site and carries noindex. How: This pairs its path with its title and no canonical address.


		canStr : null,
		patStr : '/about',
		titStr : 'About Lilah & Norah | The Bernie Bears'


	},

	{ // What: Contact Head Row. Why: Contact overlaps the main site and carries noindex. How: This pairs its path with its title and no canonical address.


		canStr : null,
		patStr : '/contact',
		titStr : 'Contact | The Bernie Bears'


	},

	{ // What: Not Found Head Row. Why: The 404 page carries noindex. How: This pairs an address the site doesn't have with its title and no canonical address.


		canStr : null,
		patStr : '/no-such-page',
		titStr : 'Page Not Found | The Bernie Bears'


	}


];

// #endregion PAG_HEA_ARR



// #region SOC_KEY_ARR

/**
 * SOC_KEY_ARR = Social Key Array
 *
 * @summary
 * Every Open Graph and Twitter tag key a complete social preview card needs,
 * per the social preview rule, plus twitter:site, since the brand has a real
 * X account. Every row is one tag key the home page must carry, so no row
 * needs a comment of its own.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const SOC_KEY_ARR = [ // What: Social Key Array. Why: The social preview rule lists every tag a complete card needs. How: Each entry names one Open Graph or Twitter tag the page must carry.


	'og:description',
	'og:image',
	'og:image:alt',
	'og:image:height',
	'og:image:type',
	'og:image:width',
	'og:locale',
	'og:site_name',
	'og:title',
	'og:type',
	'og:url',
	'twitter:card',
	'twitter:description',
	'twitter:image',
	'twitter:image:alt',
	'twitter:site',
	'twitter:title'


];

// #endregion SOC_KEY_ARR

// #endregion Constants



// #region Helpers

// #region heaCheFun

/**
 * heaCheFun = Head Check Function
 *
 * @summary
 * Checks that the page showing now has the head its row describes: its exact
 * title, exactly one description, the brand as author, and one h1. A page
 * with a canonical address has that one canonical link, a description of 120
 * to 125 characters, and no robots tag; a page without one has a noindex
 * robots tag and no canonical link. Counting the tags also catches a
 * navigation that left the previous page's tags behind.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to check.
 * @param heaRowObj - Head Row Object: The page's row from PAG_HEA_ARR.
 *
 * @returns A promise that settles once every check has passed, with no
 *          value.
 *
 * @example
 * ```ts
 * heaCheFun(page, PAG_HEA_ARR[0]) // => Promise<void>
 * ```
 *
*/

async function heaCheFun ( curPagObj : Page, heaRowObj : typeof PAG_HEA_ARR[ number ] ) : Promise< void > {


	await expect( curPagObj ).toHaveTitle( heaRowObj.titStr ); // What: Title Assertion. Why: Search listings and tabs name the page by its title. How: This waits for the page's own title.

	expect( heaRowObj.titStr.length ).toBeLessThanOrEqual( 60 ); // What: Title Length Assertion. Why: Search listings and link cards cut long titles off. How: This keeps it to 60 characters.

	await expect( curPagObj.locator( 'meta[name="author"]' ) ).toHaveAttribute( 'content', 'The Bernie Bears' ); // What: Author Assertion. Why: A real brand's site names the brand as its author. How: This checks the author tag.
	await expect( curPagObj.locator( 'meta[name="description"]' ) ).toHaveCount( 1 );                            // What: Single Description Assertion. Why: Two descriptions leave search engines to guess. How: This checks there's exactly one on every page.
	await expect( curPagObj.getByRole( 'heading', { level : 1 } ) ).toHaveCount( 1 );                            // What: Single Heading Assertion. Why: One h1 tells search engines and screen readers what the page is about. How: This checks there's exactly one.



	if ( heaRowObj.canStr === null ) { // What: Noindex Page Branch. Why: About, Contact, and the 404 page must stay out of search results. How: This checks for the noindex tag and the absence of a canonical link.


		await expect( curPagObj.locator( 'meta[name="robots"]' ) ).toHaveAttribute( 'content', 'noindex' ); // What: Noindex Assertion. Why: Search engines must leave the page out. How: This checks the one robots tag says noindex.
		await expect( curPagObj.locator( 'link[rel="canonical"]' ) ).toHaveCount( 0 );                      // What: No Canonical Assertion. Why: A page kept out of search has no use for a canonical address, and one left over from the previous page would contradict it. How: This checks there's none.


	}

	else { // What: Indexed Page Branch. Why: Home and Social Links have to be findable and described. How: This checks their one description and canonical link, and that nothing keeps them out.


		const desConStr = await curPagObj.locator( 'meta[name="description"]' ).getAttribute( 'content' ) ?? ''; // What: Description Content String. Why: The description's length is checked against what listings show. How: This reads the one description's text.


		expect( desConStr.length ).toBeGreaterThanOrEqual( 120 ); // What: Description Minimum Assertion. Why: A summary that's too short wastes the space a listing gives it, and link preview checkers flag one under 120 characters. How: This checks it runs at least 120 characters.
		expect( desConStr.length ).toBeLessThanOrEqual( 125 );    // What: Description Maximum Assertion. Why: Phones cut a summary off around 125 characters. How: This checks it stays within that.

		await expect( curPagObj.locator( 'link[rel="canonical"]' ) ).toHaveCount( 1 );                            // What: Single Canonical Assertion. Why: Two canonical links leave search engines to guess. How: This checks there's exactly one.
		await expect( curPagObj.locator( 'link[rel="canonical"]' ) ).toHaveAttribute( 'href', heaRowObj.canStr ); // What: Canonical Assertion. Why: Every address Netlify serves the page at should count as its live one. How: This checks the canonical link names it.
		await expect( curPagObj.locator( 'meta[name="robots"]' ) ).toHaveCount( 0 );                              // What: Indexable Assertion. Why: The page has to stay findable. How: This checks it carries no robots tag that could keep it out.


	}


}

// #endregion heaCheFun

// #endregion Helpers



// #region Module Init

for ( const heaRowObj of PAG_HEA_ARR ) { // What: Page Head Loop. Why: Every page's head is checked when it's loaded directly, as a search engine loads it. How: This declares one test per page.


	test( `${ heaRowObj.patStr } has the right head`, async ( { page : curPagObj } ) => { // What: Page Head Test. Why: Each page should say what it is and whether it belongs in search results. How: This loads the page and checks its head.


		await opePagFun( curPagObj, heaRowObj.patStr ); // What: Page Open Call. Why: The check starts on its page. How: This loads it.

		await heaCheFun( curPagObj, heaRowObj ); // What: Head Check Call. Why: The page's head is checked against its row. How: This runs every head check.


	} );


}



test( 'moving between pages swaps their head tags', async ( { page : curPagObj } ) => { // What: Navigation Head Test. Why: React adds and removes each page's tags as visitors move around, and a leftover description or noindex would tell search engines the wrong thing. How: This walks from Home to About to Social Links through the site's own links, checking each head.


	await curPagObj.goto( '/' ); // What: Home Open Call. Why: The walk starts on an indexed page. How: This loads the root path.

	await heaCheFun( curPagObj, PAG_HEA_ARR[ 0 ] ); // What: Home Head Check. Why: The walk starts from a known head. How: This checks Home's.

	await curPagObj.getByRole( 'navigation', { name : 'Footer' } ).getByRole( 'link', { exact : true, name : 'About' } ).click(); // What: About Link Click. Why: About carries noindex, so Home's canonical must go. How: This follows the footer's "About" link.

	await heaCheFun( curPagObj, PAG_HEA_ARR[ 2 ] ); // What: About Head Check. Why: Home's tags must be gone and About's noindex in place. How: This checks About's head.

	await curPagObj.getByRole( 'navigation', { name : 'Footer' } ).getByRole( 'link', { exact : true, name : 'Social Links' } ).click(); // What: Social Links Link Click. Why: Social Links is indexed again, so About's noindex must go. How: This follows the footer's "Social Links" link.

	await heaCheFun( curPagObj, PAG_HEA_ARR[ 1 ] ); // What: Social Links Head Check. Why: About's noindex must be gone and Social Links' own tags in place. How: This checks Social Links' head.

	await expect( curPagObj.locator( 'meta[name="description"]' ) ).not.toHaveAttribute( 'content', HOM_DES_STR ); // What: Own Description Assertion. Why: Social Links should describe itself, not repeat the home page. How: This checks the one description no longer reads as the home page's.


} );



test( 'the structured data points to the main site and matches the pages', async ( { page : curPagObj } ) => { // What: Structured Data Test. Why: Search engines may show the brand's details from the JSON-LD, so the profiles and email it gives have to be ones the site shows, and the brand's home has to be the main site. How: This reads the JSON-LD and compares it with the Social Links page's profile links and the Contact page's email.


	await opePagFun( curPagObj, '/links' ); // What: Social Links Open Call. Why: The profiles in the data have to be the ones this page links to. How: This loads it.


	const ldjTexStr = await curPagObj.locator( 'script[type="application/ld+json"]' ).textContent() ?? '{}';                                                                                         // What: Linked-Data-JSON Text String. Why: The structured data is read as written in the page. How: This reads the script's text.
	const socHreArr = await curPagObj.getByRole( 'main' ).locator( 'a[href^="https://"]' ).evaluateAll( ( ancEleArr ) => ancEleArr.map( ( ancCurEle ) => ancCurEle.getAttribute( 'href' ) ?? '' ) ); // What: Social Hypertext-Reference Array. Why: The data's profiles have to be the ones the page links to. How: This reads every outside link in the page's content.

	type LdjNodTyp = { '@id'? : string, '@type'? : string, email? : string, name? : string, publisher? : { '@id' : string }, sameAs? : string[], url? : string }; // What: Linked-Data-JSON Node Type. Why: The checks read a handful of fields from each node. How: This names the ones they read, all optional, since a missing one should fail an assertion rather than the parse.

	const ldjGraArr : LdjNodTyp[] = JSON.parse( ldjTexStr )[ '@graph' ] ?? []; // What: Linked-Data-JSON Graph Array. Why: The brand and the site are separate nodes, each checked on its own. How: This parses the text and reads its graph, or an empty list if it's missing.

	const orgNodObj = ldjGraArr.find( ( graNodObj ) => graNodObj[ '@type' ] === 'Organization' ) ?? {}; // What: Organization Node Object. Why: The brand's details are checked together. How: This finds its node, or an empty object if it's missing.
	const webNodObj = ldjGraArr.find( ( graNodObj ) => graNodObj[ '@type' ] === 'WebSite' ) ?? {};      // What: WebSite Node Object. Why: This site's details are checked together. How: This finds its node, or an empty object if it's missing.


	expect( [ orgNodObj.name, orgNodObj.url, webNodObj.name, webNodObj.url ] ).toEqual( [ 'The Bernie Bears', MAI_URL_STR, 'The Bernie Bears', LIV_URL_STR ] ); // What: Brand And Site Assertion. Why: The brand's home is the main site, and this site is only one of its sites. How: This checks the brand's address is the main site's and the site's is this domain's.
	expect( webNodObj.publisher?.[ '@id' ] ).toBe( orgNodObj[ '@id' ] );                                                                                        // What: Publisher Link Assertion. Why: Search engines join the nodes by their IDs. How: This checks the site names the brand as its publisher.
	expect( [ ...( orgNodObj.sameAs ?? [] ) ].sort() ).toEqual( socHreArr.filter( ( hreCurStr ) => !hreCurStr.startsWith( MAI_URL_STR ) ).sort() );             // What: Profiles Assertion. Why: Every profile in the data has to be one the page links to, and every profile the page links to belongs in the data. How: This compares the two lists, leaving out the "Shop" card's link to the main site.

	await opePagFun( curPagObj, '/contact' ); // What: Contact Open Call. Why: The data's email has to be the one the Contact page offers. How: This loads it.

	await expect( curPagObj.locator( `a[href="mailto:${ orgNodObj.email }"]` ).first() ).toBeAttached(); // What: Email Shown Assertion. Why: The email in the data has to be one the site offers. How: This checks the Contact page links to it.


} );



test( 'the raw page carries the home title and description for script-free readers', async ( { request : reqCotObj } ) => { // What: Raw Head Test. Why: Link checkers and many crawlers read the page without running the site's script, so the title and description have to be in index.html itself. How: This fetches the built root as raw HTML and checks both.


	const rawHtmStr = await ( await reqCotObj.get( `${ PRE_URL_STR }/` ) ).text();                                        // What: Raw HTML String. Why: The page is read the way a script-free reader reads what ships. How: This fetches the built root's HTML without a browser.
	const titTexStr = rawHtmStr.match( /<title>([^<]*)<\/title>/ )?.[ 1 ].replace( /&amp;/g, '&' ) ?? ''; // What: Title Text String. Why: The raw title is checked as written. How: This reads the title element's text and decodes its ampersand.


	expect( titTexStr ).toBe( PAG_HEA_ARR[ 0 ].titStr );                                       // What: Raw Title Assertion. Why: The raw page should name the home page in full, not the bare site name. How: This checks it matches the home page's title.
	expect( titTexStr.length ).toBeGreaterThanOrEqual( 50 );                                   // What: Raw Title Length Assertion. Why: A bare site name would leave most of a listing's room unused, so the raw title has to be the full one. How: This checks it runs at least 50 characters.
	expect( rawHtmStr ).toContain( `<meta name='description' content='${ HOM_DES_STR }' />` ); // What: Raw Description Assertion. Why: Checkers and crawlers without the script need a description to show. How: This checks the raw page carries the home page's.


} );



test( 'robots.txt welcomes crawlers and names the sitemap', async ( { request : reqCotObj } ) => { // What: Robots File Test. Why: Crawlers read robots.txt before anything else. How: This fetches it and checks its rules and sitemap line.


	const robTexStr = await ( await reqCotObj.get( '/robots.txt' ) ).text(); // What: Robots Text String. Why: The file's rules are checked as served. How: This fetches and reads it.


	expect( robTexStr ).toContain( 'User-agent: *\nAllow: /' );              // What: Allow All Assertion. Why: Every crawler may read the site, since the unwanted pages keep themselves out with noindex. How: This checks the all-crawlers group allows the whole site.
	expect( robTexStr.match( /^User-agent:/gm ) ).toHaveLength( 1 );         // What: Single Group Assertion. Why: A second group could shut one crawler out of pages the first allows. How: This checks the file holds one User-agent line.
	expect( robTexStr ).not.toMatch( /^Disallow:/m );                        // What: No Disallow Assertion. Why: A Disallow rule with a path would hide part of the site from search. How: This checks the file has no Disallow line.
	expect( robTexStr ).toContain( `Sitemap: ${ LIV_URL_STR }sitemap.xml` ); // What: Sitemap Line Assertion. Why: Crawlers find the sitemap from this line. How: This checks it names the live sitemap.


} );



test( 'the sitemap lists Home and Social Links alone', async ( { request : reqCotObj } ) => { // What: Sitemap Test. Why: The sitemap should list exactly the indexed pages, by their canonical addresses. How: This fetches it and compares its addresses with the indexed rows.


	const sitXmlStr = await ( await reqCotObj.get( '/sitemap.xml' ) ).text(); // What: Sitemap XML String. Why: The file's addresses are checked as served. How: This fetches and reads it.


	expect( [ ...sitXmlStr.matchAll( /<loc>([^<]+)<\/loc>/g ) ].map( ( locMatArr ) => locMatArr[ 1 ] ) ).toEqual( PAG_HEA_ARR.filter( ( heaRowObj ) => heaRowObj.canStr !== null ).map( ( heaRowObj ) => heaRowObj.canStr ) ); // What: Indexed Pages Assertion. Why: Listing a noindex page would contradict it, and missing an indexed page slows its discovery. How: This checks the sitemap's addresses equal the indexed pages' canonical addresses, in order.


} );



test( 'llms.txt sums up the site and links every indexed page and profile', async ( { request : reqCotObj } ) => { // What: AI Summary Test. Why: AI assistants can read llms.txt to learn what the site holds, and a page or profile it leaves out may go unread. How: This fetches the file from the build and checks its opening lines, then its links against the indexed pages and the profiles the site lists.


	const llmTexStr = await ( await reqCotObj.get( `${ PRE_URL_STR }/llms.txt` ) ).text();                      // What: Large-Language-Model Text String. Why: The file is checked as it ships. How: This fetches it from the preview server.
	const linUrlArr = [ ...llmTexStr.matchAll( /\]\(([^)]+)\)/g ) ].map( ( linMatArr ) => linMatArr[ 1 ] ); // What: Link URL Array. Why: The links are compared with the site's own lists. How: This reads each Markdown link's address, in order.


	expect( llmTexStr ).toMatch( /^# The Bernie Bears\n\n> \S/ ); // What: Opening Lines Assertion. Why: The format opens with one top heading naming the site, then a summary in a quote. How: This checks the file starts with both.
	expect( linUrlArr ).toEqual( [ ...PAG_HEA_ARR.flatMap( ( heaRowObj ) => heaRowObj.canStr ?? [] ), ...SOC_PRO_ARR.map( ( socProObj ) => socProObj.urlStr ), `${ MAI_URL_STR }pages/contact` ] ); // What: Linked Pages Assertion. Why: Every indexed page and profile should be listed, and the pages kept out of search left out. How: This checks the links equal the indexed pages' canonical addresses, the profiles, then the main site's contact page.


} );



test( 'every address in /.well-known/ answers 404 ahead of the catch-all', async ( { request : reqCotObj } ) => { // What: Well-Known Rule Test. Why: AI tools look for manifests there, and the catch-all would answer with the app's page, which they read as a broken manifest. How: This fetches the built rules and checks the folder's 404 rule comes before the catch-all.


	const rulLisArr = ( await ( await reqCotObj.get( `${ PRE_URL_STR }/_redirects` ) ).text() ).split( '\n' ).map( ( linCurStr ) => linCurStr.trim().split( /\s+/ ).join( ' ' ) ); // What: Rule List Array. Why: Netlify reads the rules line by line, first match first. How: This fetches the built rules and writes each line's fields one space apart.


	expect( rulLisArr.indexOf( '/.well-known/* /404.html 404' ) ).toBeGreaterThanOrEqual( 0 );                               // What: Rule Found Assertion. Why: Without the rule the folder would fall through to the app's page. How: This checks the built rules hold it.
	expect( rulLisArr.indexOf( '/.well-known/* /404.html 404' ) ).toBeLessThan( rulLisArr.indexOf( '/* /404.html 200' ) ); // What: Rule Order Assertion. Why: Netlify uses the first rule that matches, so the catch-all has to come later. How: This compares their places.


} );



test( 'the social preview tags are complete in the raw page', async ( { page : curPagObj, request : reqCotObj } ) => { // What: Social Tags Test. Why: A link shared anywhere should show a full card that matches the page, and link scrapers read the raw page without running the site's script. How: This fetches the built root as raw HTML, loads the home page, and checks every social tag, its absolute URLs, the theme color, and its copy against the page's own title and description.


	await curPagObj.goto( '/' ); // What: Home Load Call. Why: The cards' copy is compared with the title and description the home page shows. How: This opens the home page.


	const rawHtmStr = await ( await reqCotObj.get( `${ PRE_URL_STR }/` ) ).text(); // What: Raw HTML String. Why: The tags are read the way a link scraper reads what ships. How: This fetches the built root's HTML without a browser.
	const socTagArr = [ ...rawHtmStr.matchAll( /<meta\s+(?:property|name)=(['"])((?:og|twitter):[^'"]+)\1\s+content=(['"])(.*?)\3/g ) ].map( ( tagMatArr ) => [ tagMatArr[ 2 ], tagMatArr[ 4 ].replace( /&amp;/g, '&' ) ] ); // What: Social Tag Array. Why: The social tags are read by key and value. How: This reads each raw Open Graph and Twitter meta tag as a key and content pair, whichever quotes its attributes use, and decodes its ampersands.
	const socTagObj = Object.fromEntries( socTagArr ); // What: Social Tag Object. Why: Tags are easier to check by key. How: This turns the pairs into an object.


	expect( Object.keys( socTagObj ) ).toEqual( expect.arrayContaining( SOC_KEY_ARR ) ); // What: Complete Tags Assertion. Why: A missing tag leaves part of the card blank. How: This checks every required key is present, allowing optional extras.
	expect( [ socTagObj[ 'og:image' ], socTagObj[ 'og:url' ], socTagObj[ 'twitter:image' ] ] ).toEqual( [ `${ LIV_URL_STR }og-image.jpg`, LIV_URL_STR, `${ LIV_URL_STR }og-image.jpg` ] );         // What: Absolute URLs Assertion. Why: Scrapers can't resolve a relative address. How: This checks each URL tag names the live https address.
	expect( [ socTagObj[ 'og:image:type' ], socTagObj[ 'og:image:width' ], socTagObj[ 'og:image:height' ] ] ).toEqual( [ 'image/jpeg', '1200', '630' ] );                                          // What: Image Facts Assertion. Why: The tags have to describe the file they point at. How: This checks the type and size they give.
	expect( socTagObj[ 'twitter:site' ] ).toBe( '@theberniebears' ); // What: X Account Assertion. Why: The card should name the brand's real X account, the one the Social Links page lists. How: This checks the site tag.
	expect( await curPagObj.locator( 'meta[name="theme-color"]' ).getAttribute( 'content' ) ).toBe( '#d1afe2' );                                                                                   // What: Theme Color Assertion. Why: Discord edges the card in the page's theme color, so the tag should name the brand's lavender. How: This checks the tag's color.
	expect( [ socTagObj[ 'og:title' ], socTagObj[ 'twitter:title' ] ] ).toEqual( [ await curPagObj.title(), await curPagObj.title() ] );                                                           // What: Title Match Assertion. Why: A card should name the page the way its tab does. How: This checks both card titles match the page title.
	expect( [ socTagObj[ 'og:description' ], socTagObj[ 'twitter:description' ] ] ).toEqual( Array( 2 ).fill( await curPagObj.locator( 'meta[name="description"]' ).getAttribute( 'content' ) ) ); // What: Description Match Assertion. Why: A card should sum the page up the way its search listing does. How: This checks both card descriptions match the page's description.


} );



test( 'the social preview image is a 1,200x630 JPEG under 300 KB', async ( { request : reqCotObj } ) => { // What: Preview Image Test. Why: The social tags promise a 1,200x630 card under the preview size limit. How: This fetches the image, checks its byte count, and reads its size from the JPEG's frame header.


	const imaResObj = await reqCotObj.get( '/og-image.jpg' ); // What: Image Response Object. Why: The image has to exist where the tags point. How: This fetches it from the site.
	const jpeBufObj = await imaResObj.body();                 // What: JPEG Buffer Object. Why: The image's size is written in its frame header. How: This reads the response bytes.

	let segOffNum = 2; // What: Segment Offset Number. Why: A JPEG's size sits in its frame segment, after a varying run of other segments. How: This starts just past the file's opening marker.


	while ( segOffNum < jpeBufObj.length && ( jpeBufObj[ segOffNum + 1 ] < 0xC0 || jpeBufObj[ segOffNum + 1 ] > 0xC2 ) ) segOffNum += 2 + jpeBufObj.readUInt16BE( segOffNum + 2 ); // What: Frame Segment Search. Why: The frame segment's marker is 0xC0, 0xC1, or 0xC2, and every segment before it gives its own length. How: This hops from segment to segment until it lands on the frame.



	expect( imaResObj.headers()[ 'content-type' ] ).toBe( 'image/jpeg' );                                                    // What: JPEG Type Assertion. Why: The tags promise a JPEG. How: This checks the served type.
	expect( jpeBufObj.length ).toBeLessThan( 300 * 1024 );                                                                   // What: JPEG Bytes Assertion. Why: The social preview rules keep the card under 300 KB. How: This checks the file's byte count.
	expect( [ jpeBufObj.readUInt16BE( segOffNum + 7 ), jpeBufObj.readUInt16BE( segOffNum + 5 ) ] ).toEqual( [ 1200, 630 ] ); // What: JPEG Size Assertion. Why: The tags promise 1,200 by 630 pixels. How: This reads the width and height the frame segment stores after its marker, length, and precision.


} );



test( 'every icon the head links to is served at its size', async ( { page : curPagObj, request : reqCotObj } ) => { // What: Icons Test. Why: Browsers and apps fetch the icons the head names, and a missing or wrong-sized one shows a blank or blurry mark. How: This reads every icon link and checks each file exists and, for PNGs, has the size its link promises.


	await curPagObj.goto( '/' ); // What: Home Load Call. Why: The icon links live in the page's head. How: This opens the home page.


	const icoLinArr = await curPagObj.locator( 'link[rel="icon"], link[rel="apple-touch-icon"]' ).evaluateAll( ( linEleArr ) => linEleArr.map( ( linCurEle ) => [ linCurEle.getAttribute( 'href' ) || '', linCurEle.getAttribute( 'sizes' ) || '' ] ) ); // What: Icon Link Array. Why: Each icon is checked against its own link. How: This reads every icon link's address and size.


	expect( icoLinArr.length ).toBe( 7 ); // What: Icon Count Assertion. Why: The set is the SVG, the ICO, four PNG sizes, and the Apple touch icon. How: This checks all seven are linked.


	for ( const [ icoHreStr, icoSizStr ] of icoLinArr ) { // What: Icon Check Loop. Why: Every linked icon has to be real. How: This fetches each one in turn.


		const icoResObj = await reqCotObj.get( icoHreStr ); // What: Icon Response Object. Why: The icon has to exist where its link points. How: This fetches it.
		const icoBufObj = await icoResObj.body();           // What: Icon Buffer Object. Why: A PNG's size is written in its header. How: This reads the bytes.


		expect( icoResObj.ok() ).toBe( true ); // What: Icon Served Assertion. Why: A missing icon falls through to the app's HTML. How: This checks the file is served.



		if ( icoHreStr.endsWith( '.svg' ) ) { // What: SVG Icon Guard. Why: The SVG mark has no fixed size to check. How: This checks it's served as an SVG and moves on.


			expect( icoResObj.headers()[ 'content-type' ] ).toContain( 'image/svg+xml' ); // What: SVG Type Assertion. Why: The SVG mark has to be served as an SVG. How: This checks the served type.



			continue; // What: SVG Skip. Why: The size checks below don't apply to it. How: This moves on to the next icon.


		}



		if ( icoSizStr === 'any' ) { // What: ICO Header Guard. Why: favicon.ico isn't a PNG and has no single size. How: This checks its header marks it an icon file and moves on.


			expect( icoBufObj.readUInt16LE( 2 ) ).toBe( 1 ); // What: ICO Type Assertion. Why: The file has to be a real icon file. How: This checks its header's type field reads 1.



			continue; // What: ICO Skip. Why: The PNG size check below doesn't apply to it. How: This moves on to the next icon.


		}



		expect( `${ icoBufObj.readUInt32BE( 16 ) }x${ icoBufObj.readUInt32BE( 20 ) }` ).toBe( icoSizStr ); // What: PNG Icon Size Assertion. Why: Each PNG should be the size its link promises. How: This reads the width and height from its header.


	}


} );

// #endregion Module Init


