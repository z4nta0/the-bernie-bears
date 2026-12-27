


// #region Imports

import { expect } from '@playwright/test'; // What: Expect. Why: Each screen passes only when a photo uses the copy cut for it. How: This asserts on what each check reads.
import { test   } from '@playwright/test'; // What: Test. Why: Each kind of screen is its own test. How: This declares them.

// #endregion Imports



/**
 * images.spec.ts = Images Spec
 *
 * @summary
 * Checks the photos the pages offer in several copies, in whichever engine the
 * project runs. Each kind of screen has to download the copy cut for it, since
 * a phone given the full copy downloads several times what it shows. The home
 * page's entrance also has to show the portrait, its largest first paint,
 * solid from its first frame, since browsers don't count a transparent image
 * as painted.
 *
 * Sections:
 *  - Constants
 *  - Module Init
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const COP_ROW_ARR : [ string, number, number, number, string ][] = [ // What: Copy Row Array. Why: Which copy of a photo a screen downloads depends on how wide the photo is drawn there and how many device pixels the screen draws per CSS pixel. How: Each row is the photo's file name, a screen's width, height, and pixel ratio, and the ending of the copy it should use.


	[ 'portrait-both', 412,  823, 1.75, '-small'  ], // What: Portrait Phone Row. Why: PageSpeed's test phone shows the portrait about 414 device pixels wide. How: It should take the 424px copy.
	[ 'portrait-both', 390,  844, 3,    '-medium' ], // What: Portrait Dense Phone Row. Why: A phone with three device pixels to a CSS pixel shows it about 710 device pixels wide. How: It should take the 720px copy.
	[ 'portrait-both', 1440, 900, 1,    '-tiny'   ], // What: Portrait Desktop Row. Why: A wide screen of ordinary density shows it about 345px wide. How: It should take the 346px copy.
	[ 'portrait-both', 1440, 900, 2,    '-medium' ], // What: Portrait Dense Desktop Row. Why: A wide screen with two device pixels to a CSS pixel shows it about 690 device pixels wide. How: It should take the 720px copy.
	[ 'portrait-both', 1440, 900, 3,    ''        ], // What: Portrait Densest Desktop Row. Why: Three device pixels to a CSS pixel show it about 1,035 device pixels wide. How: It should take the full copy.
	[ 'group-photo',   412,  823, 1.75, '-medium' ], // What: Cartoon Phone Row. Why: PageSpeed's test phone shows the photo about 530 device pixels wide. How: It should take the 540px copy.
	[ 'group-photo',   390,  844, 3,    ''        ], // What: Cartoon Dense Phone Row. Why: Three device pixels to a CSS pixel show the photo about 909 device pixels wide. How: It should take the full copy.
	[ 'group-photo',   1440, 900, 1,    '-small'  ], // What: Cartoon Desktop Row. Why: A wide screen of ordinary density shows the photo about 303px wide. How: It should take the 304px copy.
	[ 'lilah',         412,  823, 1.75, '-medium' ], // What: Lilah Phone Row. Why: PageSpeed's test phone shows the photo about 227 device pixels wide. How: It should take the 232px copy.
	[ 'lilah',         390,  844, 3,    ''        ], // What: Lilah Dense Phone Row. Why: Three device pixels to a CSS pixel show the photo about 390 device pixels wide. How: It should take the full copy.
	[ 'lilah',         1440, 900, 1,    '-small'  ], // What: Lilah Desktop Row. Why: A wide screen of ordinary density shows the photo about 130px wide. How: It should take the 132px copy.
	[ 'norah',         412,  823, 1.75, '-medium' ], // What: Norah Phone Row. Why: PageSpeed's test phone shows the photo about 227 device pixels wide. How: It should take the 232px copy.
	[ 'norah',         390,  844, 3,    ''        ], // What: Norah Dense Phone Row. Why: Three device pixels to a CSS pixel show the photo about 390 device pixels wide. How: It should take the full copy.
	[ 'norah',         1440, 900, 1,    '-small'  ]  // What: Norah Desktop Row. Why: A wide screen of ordinary density shows the photo about 130px wide. How: It should take the 132px copy.


];

const PHO_ROW_OBJ : Record< string, [ string, string ] > = { // What: Photo Row Object. Why: Each photo is found on its page the way a screen reader names it. How: This keys the page's address and the photo's alt text by its file name.


	'group-photo'   : [ '/about', 'Cartoonized picture of The Bernie Bears, both Lilah and Norah' ], // What: Group Photo Row. Why: The cartoon is on About. How: This gives its address and alt text.
	'lilah'         : [ '/about', 'Picture of Lilah, the older sister'                            ], // What: Lilah Row. Why: Lilah's photo is on About. How: This gives its address and alt text.
	'norah'         : [ '/about', 'Picture of Norah, the younger sister'                          ], // What: Norah Row. Why: Norah's photo is on About. How: This gives its address and alt text.
	'portrait-both' : [ '/',      'Lilah and Norah, the Bernie Bears'                             ]  // What: Portrait Row. Why: The portrait is on Home. How: This gives its address and alt text.


};

// #endregion Constants



// #region Module Init

for ( const [ phoNamStr, vieWidNum, vieHeiNum, pixRatNum, copEndStr ] of COP_ROW_ARR ) { // What: Copy Row Loop. Why: Each kind of screen is its own test. How: This walks the rows.


	test( `the ${ phoNamStr } photo at ${ vieWidNum.toLocaleString( 'en-US' ) }px wide and a pixel ratio of ${ pixRatNum } uses its ${ copEndStr.slice( 1 ) || 'full' } copy`, async ( { baseURL : basUrlStr, browser : curBroObj } ) => { // What: Photo Copy Test. Why: A sizes hint that drifts from the layout would have a phone download a copy far larger than it shows, or a blurry one. How: This opens the photo's page on a screen of the row's size and pixel ratio and reads which copy the photo chose.


		const curCotObj = await curBroObj.newContext( { baseURL : basUrlStr, deviceScaleFactor : pixRatNum, viewport : { height : vieHeiNum, width : vieWidNum } } ); // What: Current Context Object. Why: A screen's pixel ratio is set when its context is made. How: This opens one at the row's size and ratio.
		const curPagObj = await curCotObj.newPage();                                                                                                                  // What: Current Page Object. Why: The page loads on that screen. How: This opens a page in the context.


		const [ pagPatStr, phoAltStr ] = PHO_ROW_OBJ[ phoNamStr ]; // What: Page Path String. Why: The photo is on one page. How: This is its address. // What: Photo Alternative String. Why: The photo is found the way a screen reader names it. How: This is its alt text.


		await curPagObj.goto( pagPatStr ); // What: Photo Page Navigation. Why: The photo chooses its copy as it loads. How: This opens its page.


		const phoImaObj = curPagObj.getByRole( 'img', { name : phoAltStr } ); // What: Photo Image Object. Why: The photo is found by its alt text. How: This locates it.


		await phoImaObj.scrollIntoViewIfNeeded(); // What: Photo Scroll Call. Why: A photo below the first screen loads only as it nears view. How: This scrolls to it.

		await expect.poll( () => phoImaObj.evaluate( ( phoImaEle ) => ( phoImaEle as HTMLImageElement ).complete && ( phoImaEle as HTMLImageElement ).currentSrc !== '' ) ).toBe( true ); // What: Photo Loaded Assertion. Why: The chosen copy is only known once the photo has loaded. How: This waits until it has. // What: Type Assertion Note. Why: The locator's element is typed as a plain element. How: The role and name match only the photo's image.


		const copSouStr = await phoImaObj.evaluate( ( phoImaEle ) => new URL( ( phoImaEle as HTMLImageElement ).currentSrc ).pathname.split( '/' ).pop() ?? '' ); // What: Copy Source String. Why: The copy is told by its file's name. How: This reads the last part of the chosen copy's path. // What: Type Assertion Note. Why: The locator's element is typed as a plain element. How: The role and name match only the photo's image.


		await curCotObj.close(); // What: Context Close Call. Why: The context was opened by the test rather than by Playwright. How: This closes it once the photo is read.

		expect( copSouStr ).toBe( `${ phoNamStr }${ copEndStr }.webp` ); // What: Right Copy Assertion. Why: Each screen should get the copy cut for it. How: This checks the photo's file name, which the dev server leaves without a hash, is the row's copy.


	} );


}



test( 'the portrait arrives without fading', async ( { page : curPagObj } ) => { // What: Solid Entrance Test. Why: A browser doesn't count a fully transparent image as painted, so a fade would record the page's largest paint late. How: This opens Home and checks the entrance above the portrait plays, and that no animation above it touches opacity.


	await curPagObj.goto( '/' ); // What: Home Page Navigation. Why: The entrance plays as the page opens. How: This opens Home.


	const aniProArr = await curPagObj.getByRole( 'img', { name : PHO_ROW_OBJ[ 'portrait-both' ][ 1 ] } ).evaluate( ( porImaEle ) => { // What: Animated Property Array. Why: The portrait is as transparent as anything it sits inside. How: This lists the properties animated on the portrait and each of its ancestors.


		const namLisArr : string[] = []; // What: Name List Array. Why: Several elements can animate at once. How: This collects each animated property's name.


		for ( let ancCurEle : Element | null = porImaEle; ancCurEle; ancCurEle = ancCurEle.parentElement ) for ( const aniCurObj of ancCurEle.getAnimations() ) namLisArr.push( ...( aniCurObj.effect as KeyframeEffect ).getKeyframes().flatMap( ( keyFraObj ) => Object.keys( keyFraObj ) ) ); // What: Ancestor Walk Loop. Why: An entrance on any level would carry the portrait with it. How: This climbs from the portrait to the root, adding the properties each animation's keyframes name, a finished entrance included, since it holds its last frame. // What: Type Assertion Note. Why: An animation's effect is typed as a plain effect. How: CSS animations always carry a keyframe effect.



		return namLisArr; // What: Names Return. Why: The test checks the names. How: This hands back the list.


	} );


	expect( aniProArr ).toContain( 'transform' );   // What: Entrance Found Assertion. Why: With no entrance playing, the check below would prove nothing. How: This checks the slide is there.
	expect( aniProArr ).not.toContain( 'opacity' ); // What: No Fade Assertion. Why: The portrait should be solid from its first frame. How: This checks no animation above it changes opacity.


} );

// #endregion Module Init


