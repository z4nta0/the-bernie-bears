


// #region Imports

import { HomPagCom    } from './pages/home/home.tsx'; // What: Home Page Component. Why: The site's root address is its home page, so its code comes with the app's rather than after it. How: The Home route renders it.
import { matchPath    } from 'react-router';          // What: Match Path. Why: The first page's code is loaded before anything renders. How: preRouFun matches the address against each route's path.
import { NavBarCom    } from './ui/nav.tsx';          // What: Navigation Bar Component. Why: Every page starts with the shared bar. How: This renders above the routes.
import { relErrFun    } from './utils/reload.ts';     // What: Reload Error Function. Why: A page's file may be gone once a new version of the site is live. How: The page loader passes a failed load to it, which reloads the site.
import { Route        } from 'react-router';          // What: Route. Why: Each page is matched to its path. How: This declares one route per page.
import { Routes       } from 'react-router';          // What: Routes. Why: Only one page should render for any path. How: This renders the route whose path best matches the address.
import { SitFooCom    } from './ui/footer.tsx';       // What: Site Footer Component. Why: Every page ends with the shared footer. How: This renders below the routes.
import { Suspense     } from 'react';                 // What: Suspense. Why: A page whose code hasn't loaded yet can't render. How: This holds the routes, and a page waiting on its code keeps the page before it on screen, since the router changes pages in a transition.
import { traProFun    } from './utils/promise.ts';    // What: Track Promise Function. Why: A page whose code has loaded should render without waiting. How: This marks each page's loading promise with its outcome.
import { use          } from 'react';                 // What: Use. Why: A page waits for its code the first time. How: LazPagCom reads the page's loading promise with it.
import { useScrTopFun } from './ui/scroll-top.ts';    // What: Use Scroll Top Function. Why: A new page should open at its top rather than where the last one was scrolled. How: The app root calls it once, and it scrolls on every link-driven navigation.

// #endregion Imports



/**
 * app.tsx = App
 *
 * @summary
 * The site's root component, mounted by main.tsx inside the router: the bar,
 * the main landmark holding whichever page the address matches, and the
 * footer, stacked in a column at least as tall as the screen so the footer
 * sits at the bottom of a short page. It also returns the window to the top
 * after each link-driven navigation. Every page but Home loads its code as a
 * file of its own the first time it's shown, and preRouFun loads the first
 * page's code before anything renders. A new page is added as another route
 * here, above the catch-all route that sends every unknown address to the
 * 404 page, with its loader.
 *
 * Sections:
 *  - Constants
 *  - Module State
 *  - Helpers
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const PAG_LOD_OBJ : Record< string, () => Promise< React.JSX.Element > > = { // What: Page Load Object. Why: Each page but Home loads its code only when it's shown, so a visitor downloads only the pages they open. How: This maps each route's path to a function that loads its page as a file of its own and gives back the page's element.


	'*'        : () => import( './pages/not-found/not-found.tsx' ).then( ( pagModObj ) => <pagModObj.NotFouCom /> ), // What: Not Found Loader. Why: Unknown addresses need a page of their own. How: This loads the 404 page.
	'/about'   : () => import( './pages/about/about.tsx' ).then( ( pagModObj ) => <pagModObj.AboPagCom /> ),         // What: About Loader. Why: The girls' story has its own page. How: This loads the About page.
	'/contact' : () => import( './pages/contact/contact.tsx' ).then( ( pagModObj ) => <pagModObj.ConPagCom /> ),     // What: Contact Loader. Why: The ways to get in touch have their own page. How: This loads the Contact page.
	'/links'   : () => import( './pages/links/links.tsx' ).then( ( pagModObj ) => <pagModObj.LinPagCom /> )          // What: Links Loader. Why: The places to follow the girls have their own page. How: This loads the Social Links page.


};

// #endregion Constants



// #region Module State

const PAG_PRO_MAP = new Map< string, Promise< React.JSX.Element > >(); // What: Page Promise Map. Why: React's use() needs the same promise each time a page is shown. How: This keeps each route's loading promise once it's asked for.

// #endregion Module State



// #region Helpers

// #region pagLodFun

/**
 * pagLodFun = Page Load Function
 *
 * @summary
 * Loads a route's page, as a file of its own, the first time it's asked for,
 * reloading the site if the file has gone, and hands back the same promise
 * every time after, marked with its outcome once it settles, so React's
 * use() renders a page already loaded without waiting. It expects one of
 * PAG_LOD_OBJ's paths.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param rouPatStr - Route Path String: The route's path, as PAG_LOD_OBJ keys
 *                    it.
 *
 * @returns A promise that resolves with the page's element.
 *
 * @example
 * ```ts
 * pagLodFun('/about') // => <AboPagCom />
 * ```
 *
*/

function pagLodFun ( rouPatStr : string ) : Promise< React.JSX.Element > {


	const oldProObj = PAG_PRO_MAP.get( rouPatStr ); // What: Old Promise Object. Why: A page asked for before shouldn't load again. How: This reads the route's promise, if there is one.


	if ( oldProObj ) return oldProObj; // What: Loaded Guard. Why: React needs the same promise each time. How: This hands back the one already made.



	const newProObj = traProFun( PAG_LOD_OBJ[ rouPatStr ]().catch( relErrFun ) ); // What: New Promise Object. Why: The page loads the first time it's asked for. How: This starts loading its file, reloading the site if the file has gone, and tracks the promise.


	PAG_PRO_MAP.set( rouPatStr, newProObj ); // What: Promise Store Call. Why: The next request for the route should find it. How: This keeps the promise under the route's path.



	return newProObj; // What: Promise Return. Why: The caller reads the page from it. How: This hands back the new promise.


}

// #endregion pagLodFun



// #region preRouFun

/**
 * preRouFun = Preload Route Function
 *
 * @summary
 * Loads the code of the page at an address before the site first renders, so
 * the first page never waits on its own code, unless it's Home, whose code
 * comes with the app's. An address no route names loads the 404 page.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param adrPatStr - Address Path String: The address's path.
 *
 * @returns A promise that settles once the page's code is loaded, with no
 *          value.
 *
 * @example
 * ```ts
 * preRouFun('/about') // => Promise<void>
 * ```
 *
*/

async function preRouFun ( adrPatStr : string ) : Promise< void > {


	if ( matchPath( '/', adrPatStr ) ) return; // What: Home Guard. Why: Home's code comes with the app's. How: This returns at once on the root address.



	const rouPatStr = Object.keys( PAG_LOD_OBJ ).find( ( patKeyStr ) => patKeyStr !== '*' && matchPath( patKeyStr, adrPatStr ) ) ?? '*'; // What: Route Path String. Why: The address's route decides which page loads. How: This finds the first route path the address matches, or the catch-all.


	await pagLodFun( rouPatStr ); // What: Load Wait Call. Why: The first render shouldn't start until its page can render whole. How: This waits for the page's code.


}

// #endregion preRouFun

// #endregion Helpers



// #region Components

type LpcProTyp = { rouPatStr : string }; // What: Lazy-Page-Component Props Type. Why: The lazy page needs to know which route it shows. How: This types its one prop.

// #region LazPagCom

/**
 * LazPagCom = Lazy Page Component
 *
 * @summary
 * Renders a route's page once its code has loaded, suspending the first
 * time until it has, which keeps the page before it on screen, since the
 * router changes pages in a transition. After that, and for the first page,
 * which preRouFun loads before anything renders, it renders at once.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.rouPatStr - Route Path String: The route's path, as PAG_LOD_OBJ
 *                          keys it.
 *
 * @returns The route's page.
 *
 * @example
 * ```tsx
 * LazPagCom({ rouPatStr }) // => <LazPagCom />
 * ```
 *
*/

function LazPagCom ( { rouPatStr } : LpcProTyp ) : React.JSX.Element {


	return use( pagLodFun( rouPatStr ) ); // What: Page Element Return. Why: The page renders once its code has loaded. How: This reads the route's page element from its loading promise, suspending until it's there.


}

// #endregion LazPagCom



// #region AppRooCom

/**
 * AppRooCom = App Root Component
 *
 * @summary
 * The top of the component tree: renders the bar, the page the address
 * matches inside the main landmark, and the footer, so every page shares the
 * same frame. The main landmark grows to fill the column, which keeps the
 * footer at the bottom of the screen on a short page. It calls useScrTopFun
 * once, so every link-driven navigation opens the new page at its top.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props - This component does not use any props.
 *
 * @returns The app's wrapper div.
 *
 * @example
 * ```tsx
 * AppRooCom() // => <AppRooCom />
 * ```
 *
*/

function AppRooCom () : React.JSX.Element {


	useScrTopFun(); // What: Scroll Top Call. Why: Every link to another page should open it at its top. How: This runs the hook once from the root, which stays mounted across every route.



	return (


		<div
			style={{
				display       : 'flex',
				flexDirection : 'column',
				minHeight     : '100vh',
				position      : 'relative',
				zIndex        : 1
			}}
		>{ /* What: App Wrapper Div Element. Why: The bar, the page, and the footer stack in one column at least as tall as the screen. How: This lays them out as a flex column in a stacking context of its own, so the bar's and scrim's layers are judged inside it. */ }


			<NavBarCom />{ /* What: Navigation Bar Component. Why: Every page starts with the shared bar. How: This renders it above the page. */ }



			<main
				id='main'

				style={{
					display       : 'flex',
					flex          : 1,
					flexDirection : 'column'
				}}

				tabIndex={ -1 } // What: Main Focus Target. Why: The skip link moves focus here, and a main element can't take focus on its own. How: This makes it focusable without adding it to the Tab order.
			>{ /* What: App Main Element. Why: Each page's content is the main landmark, the skip link jumps here, and it should fill the space between the bar and the footer. How: This holds whichever page the address matches, grows to fill the column, and stacks the page as a flex column, so a page such as the 404 page can stretch to fill it too; its ID stays the plain word `main`, since the skip link's #main address names it as a navigation target. */ }


				<Suspense fallback={ null }>{ /* What: Page Suspense. Why: A page whose code hasn't loaded yet can't render. How: This waits for it, and since the router changes pages in a transition, the page before it stays on screen meanwhile, while the first page's code is loaded before the site renders at all, so its empty fallback never shows. */ }


					<Routes>{ /* What: Page Routes. Why: Only one page should render for any path. How: This renders the route below whose path best matches the address. */ }


						<Route
							element={ <HomPagCom /> }
							path='/'
						/>{ /* What: Home Route. Why: The site's root address is its home page. How: This renders HomPagCom at the root path. */ }



						<Route
							element={ <LazPagCom rouPatStr='/about' /> }
							path='/about'
						/>{ /* What: About Route. Why: The girls' story has its own page. How: This renders the About page at /about. */ }



						<Route
							element={ <LazPagCom rouPatStr='/links' /> }
							path='/links'
						/>{ /* What: Social Links Route. Why: The places to follow the girls have their own page. How: This renders the Social Links page at /links. */ }



						<Route
							element={ <LazPagCom rouPatStr='/contact' /> }
							path='/contact'
						/>{ /* What: Contact Route. Why: The ways to get in touch have their own page. How: This renders the Contact page at /contact. */ }



						<Route
							element={ <LazPagCom rouPatStr='*' /> }
							path='*' // What: Catch-All Path. Why: Any address the site doesn't have should land on the 404 page. How: The asterisk matches any path, and ranks below every route that has a path of its own.
						/>{ /* What: Not Found Route. Why: Unknown paths need a page of their own. How: This renders the 404 page for every other path. */ }


					</Routes>


				</Suspense>


			</main>



			<SitFooCom />{ /* What: Site Footer Component. Why: Every page ends with the shared footer. How: This renders it below the page. */ }


		</div>


	);


}

// #endregion AppRooCom

// #endregion Components



// #region Exports

export { AppRooCom, preRouFun }; // What: Named Exports. Why: The site's entry point loads the first page's code, then mounts the root. How: This exports the loader and AppRooCom.

// #endregion Exports


