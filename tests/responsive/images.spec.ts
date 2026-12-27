


// #region Imports

import { expect } from '@playwright/test'; // What: Expect. Why: Each screen passes only when the portrait uses the copy cut for it. How: This asserts on what each check reads.
import { test   } from '@playwright/test'; // What: Test. Why: Each kind of screen is its own test. How: This declares them.

// #endregion Imports



/**
 * images.spec.ts = Images Spec
 *
 * @summary
 * Checks the home page's portrait, the page's largest first paint, in
 * whichever engine the project runs. Each kind of screen has to download the
 * copy cut for it, since a phone given the full copy downloads several times
 * what it shows, and the page's entrance has to show the portrait solid from
 * its first frame, since browsers don't count a transparent image as painted.
 *
 * Sections:
 *  - Constants
 *  - Module Init
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const COP_ROW_ARR : [ number, number, number, string ][] = [ // What: Copy Row Array. Why: Which copy of the portrait a screen downloads depends on its width and how many device pixels it draws per CSS pixel. How: Each row is a screen's width, height, and pixel ratio, and the ending of the copy it should use.


	[ 412, 823, 1.75, '-small' ], // What: Phone Row. Why: PageSpeed's test phone shows the portrait about 414 device pixels wide. How: It should take the 424px copy.
	[ 390, 844, 3, '-medium' ],   // What: Dense Phone Row. Why: A phone with three device pixels to a CSS pixel shows it about 710 device pixels wide. How: It should take the 720px copy.
	[ 1440, 900, 1, '-small' ],   // What: Desktop Row. Why: A wide screen of ordinary density shows it about 345px wide. How: It should take the 424px copy.
	[ 1440, 900, 2, '-medium' ],  // What: Dense Desktop Row. Why: A wide screen with two device pixels to a CSS pixel shows it about 690 device pixels wide. How: It should take the 720px copy.
	[ 1440, 900, 3, '' ]          // What: Densest Desktop Row. Why: Three device pixels to a CSS pixel show it about 1,035 device pixels wide. How: It should take the full copy.


];

const POR_ALT_STR = 'Lilah and Norah, the Bernie Bears'; // What: Portrait Alternative String. Why: The portrait is found the way a screen reader names it. How: This is its alt text.

// #endregion Constants



// #region Module Init

for ( const [ vieWidNum, vieHeiNum, pixRatNum, copEndStr ] of COP_ROW_ARR ) { // What: Copy Row Loop. Why: Each kind of screen is its own test. How: This walks the rows.


	test( `the portrait at ${ vieWidNum.toLocaleString( 'en-US' ) }px wide and a pixel ratio of ${ pixRatNum } uses its ${ copEndStr.slice( 1 ) || 'full' } copy`, async ( { baseURL : basUrlStr, browser : curBroObj } ) => { // What: Portrait Copy Test. Why: A sizes hint that drifts from the layout would have a phone download a copy far larger than it shows, or a blurry one. How: This opens Home on a screen of the row's size and pixel ratio and reads which copy the portrait chose.


		const curCotObj = await curBroObj.newContext( { baseURL : basUrlStr, deviceScaleFactor : pixRatNum, viewport : { height : vieHeiNum, width : vieWidNum } } ); // What: Current Context Object. Why: A screen's pixel ratio is set when its context is made. How: This opens one at the row's size and ratio.
		const curPagObj = await curCotObj.newPage();                                                                                                                  // What: Current Page Object. Why: The page loads on that screen. How: This opens a page in the context.


		await curPagObj.goto( '/' ); // What: Home Page Navigation. Why: The portrait chooses its copy as it loads. How: This opens Home.


		const porImaObj = curPagObj.getByRole( 'img', { name : POR_ALT_STR } ); // What: Portrait Image Object. Why: The portrait is found by its alt text. How: This locates it.


		await expect.poll( () => porImaObj.evaluate( ( porImaEle ) => ( porImaEle as HTMLImageElement ).complete && ( porImaEle as HTMLImageElement ).currentSrc !== '' ) ).toBe( true ); // What: Portrait Loaded Assertion. Why: The chosen copy is only known once the portrait has loaded. How: This waits until it has. // What: Type Assertion Note. Why: The locator's element is typed as a plain element. How: The role and name match only the portrait's image.


		const copSouStr = await porImaObj.evaluate( ( porImaEle ) => new URL( ( porImaEle as HTMLImageElement ).currentSrc ).pathname.split( '/' ).pop() ?? '' ); // What: Copy Source String. Why: The copy is told by its file's name. How: This reads the last part of the chosen copy's path. // What: Type Assertion Note. Why: The locator's element is typed as a plain element. How: The role and name match only the portrait's image.


		await curCotObj.close(); // What: Context Close Call. Why: The context was opened by the test rather than by Playwright. How: This closes it once the portrait is read.

		expect( copSouStr ).toBe( `portrait-both${ copEndStr }.webp` ); // What: Right Copy Assertion. Why: Each screen should get the copy cut for it. How: This checks the portrait's file name, which the dev server leaves without a hash, is the row's copy.


	} );


}



test( 'the portrait arrives without fading', async ( { page : curPagObj } ) => { // What: Solid Entrance Test. Why: A browser doesn't count a fully transparent image as painted, so a fade would record the page's largest paint late. How: This opens Home and checks the entrance above the portrait plays, and that no animation above it touches opacity.


	await curPagObj.goto( '/' ); // What: Home Page Navigation. Why: The entrance plays as the page opens. How: This opens Home.


	const aniProArr = await curPagObj.getByRole( 'img', { name : POR_ALT_STR } ).evaluate( ( porImaEle ) => { // What: Animated Property Array. Why: The portrait is as transparent as anything it sits inside. How: This lists the properties animated on the portrait and each of its ancestors.


		const namLisArr : string[] = []; // What: Name List Array. Why: Several elements can animate at once. How: This collects each animated property's name.


		for ( let ancCurEle : Element | null = porImaEle; ancCurEle; ancCurEle = ancCurEle.parentElement ) for ( const aniCurObj of ancCurEle.getAnimations() ) namLisArr.push( ...( aniCurObj.effect as KeyframeEffect ).getKeyframes().flatMap( ( keyFraObj ) => Object.keys( keyFraObj ) ) ); // What: Ancestor Walk Loop. Why: An entrance on any level would carry the portrait with it. How: This climbs from the portrait to the root, adding the properties each animation's keyframes name, a finished entrance included, since it holds its last frame. // What: Type Assertion Note. Why: An animation's effect is typed as a plain effect. How: CSS animations always carry a keyframe effect.



		return namLisArr; // What: Names Return. Why: The test checks the names. How: This hands back the list.


	} );


	expect( aniProArr ).toContain( 'transform' );   // What: Entrance Found Assertion. Why: With no entrance playing, the check below would prove nothing. How: This checks the slide is there.
	expect( aniProArr ).not.toContain( 'opacity' ); // What: No Fade Assertion. Why: The portrait should be solid from its first frame. How: This checks no animation above it changes opacity.


} );

// #endregion Module Init


