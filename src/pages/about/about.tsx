


// #region Imports

import cssModObj from './about.module.css';        // What: CSS Module Object. Why: The About page is styled in its own module, whose class names Vite hashes. How: Each class an element carries is read from this object.
import grmWebUrl from './group-photo-medium.webp'; // What: Group-Medium WebP URL. Why: The story's cartoon is offered by width. A phone draws it with fewer pixels than its full copy holds. How: This is the medium copy its img offers.
import groWebUrl from './group-photo.webp';        // What: Group WebP URL. Why: The story sits beside a cartoon of both girls, and Vite fingerprints and checks an imported image. How: This imports the full copy's built URL for the story's img.
import grsWebUrl from './group-photo-small.webp';  // What: Group-Small WebP URL. Why: The story's cartoon is offered by width. A plain wide screen needs only a small copy. How: This is the small copy its img offers.
import lilWebUrl from './lilah.webp';              // What: Lilah WebP URL. Why: Lilah's card shows her photo, and Vite fingerprints and checks an imported image. How: This imports the full copy's built URL for her card's img.
import limWebUrl from './lilah-medium.webp';       // What: Lilah-Medium WebP URL. Why: Lilah's photo is offered by width. A phone draws it with fewer pixels than its full copy holds. How: This is the medium copy its img offers.
import lisWebUrl from './lilah-small.webp';        // What: Lilah-Small WebP URL. Why: Lilah's photo is offered by width. A plain wide screen needs only a small copy. How: This is the small copy its img offers.
import nomWebUrl from './norah-medium.webp';       // What: Norah-Medium WebP URL. Why: Norah's photo is offered by width. A phone draws it with fewer pixels than its full copy holds. How: This is the medium copy its img offers.
import norWebUrl from './norah.webp';              // What: Norah WebP URL. Why: Norah's card shows her photo, and Vite fingerprints and checks an imported image. How: This imports the full copy's built URL for her card's img.
import nosWebUrl from './norah-small.webp';        // What: Norah-Small WebP URL. Why: Norah's photo is offered by width. A plain wide screen needs only a small copy. How: This is the small copy its img offers.


import { CAR_SIZ_STR } from './photo-sources.ts';        // What: Cartoon Sizes String. Why: The browser picks the cartoon's copy by how wide it's drawn. How: This is the group photo img's sizes.
import { PHO_SIZ_OBJ } from './photo-sizes.ts';          // What: Photo Sizes Object. Why: Each photo's img carries its intrinsic size, so the page doesn't shift while they load. How: This looks up each photo's width and height.
import { SIS_SIZ_STR } from './photo-sources.ts';        // What: Sister Sizes String. Why: The browser picks each sister's copy by how wide it's drawn. How: This is both sisters' imgs' sizes.
import { souSetFun   } from '../../utils/source-set.ts'; // What: Source Set Function. Why: Each photo offers its copies by width. How: This writes each img's srcset.

// #endregion Imports



/**
 * about.tsx = About
 *
 * @summary
 * The About page: a header, the story of The Bernie Bears beside a cartoon of
 * both girls (the cartoon on top at 768px wide and below), a row of paw
 * prints, a card for each sister with her photo, description, and three
 * traits, and a grid of fun facts on a gradient band.
 *
 * Sections:
 *  - Constants
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

// #region FUN_FAC_ARR

/**
 * FUN_FAC_ARR = Fun Fact Array
 *
 * @summary
 * The six fun facts, in the order the grid shows them. Every row shares the
 * same shape, so its fields carry no comments of their own:
 *
 * - `facStr` (String): Fact String, the fact itself, shown in bold.
 *
 * - `icoStr` (String): Icon String, the fact's decorative emoji.
 *
 * - `labStr` (String): Label String, what the fact is about, shown small.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const FUN_FAC_ARR = [ // What: Fun Fact Array. Why: The page closes on six quick facts about the girls. How: Each row holds a fact's emoji, value, and label, rendered in this order.


	{ facStr : 'Bernese Mountain Dogs', icoStr : '🐕', labStr : 'Breed'          }, // What: Breed Fact Row. Why: Visitors want to know what kind of dogs they are. How: This names the breed.
	{ facStr : 'Sisters',               icoStr : '👭', labStr : 'Relationship'   }, // What: Relationship Fact Row. Why: The two are family. How: This calls them sisters.
	{ facStr : 'Silly & Heartfelt',     icoStr : '🎬', labStr : 'Content Style'  }, // What: Content Style Fact Row. Why: Visitors want to know what the posts are like. How: This sums up their style.
	{ facStr : 'All Ages Welcome',      icoStr : '🌍', labStr : 'Audience'       }, // What: Audience Fact Row. Why: Families follow along together. How: This welcomes every age.
	{ facStr : 'Costume Queens',        icoStr : '👗', labStr : 'Signature Move' }, // What: Signature Move Fact Row. Why: The costumes are what the girls are known for. How: This names them.
	{ facStr : 'Spreading Joy',         icoStr : '🩷', labStr : 'Mission'        }  // What: Mission Fact Row. Why: The facts close on why the girls post at all. How: This names their mission.


];

// #endregion FUN_FAC_ARR

// #endregion Constants



// #region Components

// #region AboPagCom

/**
 * AboPagCom = About Page Component
 *
 * @summary
 * Renders the About page: the header, the story beside the cartoon of both
 * girls (the cartoon on top at 768px wide and below), a row of paw prints,
 * Lilah's and Norah's cards, and the fun facts from FUN_FAC_ARR. Every emoji
 * is hidden from screen readers as decoration, each trait's inside a span of
 * its own.
 *
 * It also sets the page's title and a noindex tag, which React moves into
 * the document head, since the brand's main site tells the girls' story.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props - This component does not use any props.
 *
 * @returns The About page's title, robots tag, and wrapper div.
 *
 * @example
 * ```tsx
 * AboPagCom() // => <AboPagCom />
 * ```
 *
*/

function AboPagCom () : React.JSX.Element {


	return (


		<>{ /* What: About Page Fragment. Why: The page's head tags and its content render side by side. How: This groups them without adding an element. */ }


			<title>About Lilah & Norah | The Bernie Bears</title>{ /* What: Page Title Element. Why: A visitor's tab and history should name the page. How: React 19 moves this title into the document head while the page is shown, ahead of index.html's fallback. */ }

			<meta
				name='robots'

				content='noindex'
			/>{ /* What: Robots Meta Element. Why: The girls' story is told on the brand's main site, so this page stays out of search results rather than competing with it. How: React 19 moves this tag into the document head while the page is shown. */ }



			<div className={ cssModObj.pagEntDiv }>{ /* What: Page Enter Div Element. Why: The About page fades up into place like every other page. How: This holds the page's sections. */ }


				<section className={ cssModObj.pagHeaSec }>{ /* What: Page Header Section Element. Why: The page opens with its title. How: This holds the heading and a short line under it. */ }


					<h1 className={ cssModObj.pagTitHea }>Meet the Girls</h1>{ /* What: Page Title Heading Element. Why: The page's heading says who it's about. How: This names the page. */ }

					<p className={ cssModObj.pagSubPar }>Two sisters. One big fluffy adventure.</p>{ /* What: Page Subtitle Paragraph Element. Why: A short line sets the tone. How: This shows it under the heading. */ }


				</section>



				<section className={ cssModObj.aboIntSec }>{ /* What: About Intro Section Element. Why: The page opens on the girls' story. How: This sets the story beside the cartoon of both girls, stacking the cartoon above the story at 768px wide and below. */ }


					<div>{ /* What: Intro Text Div Element. Why: The story reads as one column. How: This stacks its heading and two paragraphs, with no styling of its own. */ }


						<h2 className={ cssModObj.intTitHea }>The Bernie Bears Story</h2>{ /* What: Intro Title Heading Element. Why: The story needs a heading. How: This names it. */ }

						<p className={ cssModObj.intStoPar }>{ /* What: Intro Story Paragraph Element. Why: The story begins with why The Bernie Bears exists. How: This tells how it started. */ }
							The Bernie Bears started with a simple idea: share the joy that Lilah and Norah
							bring every single day. These two Bernese Mountain Dog sisters have a gift for making
							people smile, whether they’re dressed up in adorable outfits, romping through the snow,
							or just being their big, lovable selves.
						</p>

						<p className={ cssModObj.intStoPar }>{ /* What: Intro Story Paragraph Element. Why: The story ends with the community it grew into. How: This tells how it grew and welcomes the reader. */ }
							What began as a fun way to share family moments quickly grew into a community of
							fellow dog lovers, Bernie fans, and anyone who just needs a little more fluff in
							their day. We’re so glad you’re here!
						</p>


					</div>


					<div className={ cssModObj.intVisDiv }>{ /* What: Intro Visual Div Element. Why: The cartoon sits beside the story, or above it at 768px wide and below. How: This centers its frame. */ }


						<div className={ cssModObj.groFraDiv }>{ /* What: Group Frame Div Element. Why: The cartoon sits in a rounded card. How: This frames the image. */ }


							<img
								className={ cssModObj.groPhoIma }

								fetchPriority='high' // What: Group Photo Fetch Priority. Why: The cartoon is the page's largest first paint, and the build's preload asks for it at high priority. How: This asks for the same, so the browser reuses the preload.
								height={ PHO_SIZ_OBJ[ 'group-photo' ].heiNum }
								sizes={ CAR_SIZ_STR }
								src={ groWebUrl }
								srcSet={ souSetFun( 'group-photo', { '' : groWebUrl, '-medium' : grmWebUrl, '-small' : grsWebUrl }, PHO_SIZ_OBJ ) }
								width={ PHO_SIZ_OBJ[ 'group-photo' ].widNum }

								alt='Cartoonized picture of The Bernie Bears, both Lilah and Norah'
							/>{ /* What: Group Photo Image Element. Why: The story is about both girls. How: This offers the cartoon of the two of them in three copies by width, for the browser to pick the smallest that's sharp on its screen, and gives its own width and height, so the card doesn't shift when it arrives. */ }


						</div>


					</div>


				</section>



				<div
					className={ cssModObj.pawDivDiv }

					aria-hidden='true'
				>🐾 🐾 🐾</div>{ /* What: Paw Divider Div Element. Why: A row of paw prints separates the story from the girls' cards. How: This shows three paws, hidden from screen readers as decoration. */ }



				<section className={ cssModObj.aboSisSec }>{ /* What: About Sisters Section Element. Why: Each sister gets a card of her own. How: This holds the heading and both cards. */ }


					<h2 className={ cssModObj.secTitHea }>Meet Lilah & Norah</h2>{ /* What: Section Title Heading Element. Why: The cards need a heading. How: This names the section. */ }



					<div className={ cssModObj.sisGriDiv }>{ /* What: Sisters Grid Div Element. Why: The two cards sit side by side above 768px wide, stacking at 768px and below. How: This lays them out. */ }


						<div className={` ${ cssModObj.sisCarDiv }   ${ cssModObj.sisCarDivLilah } `}>{ /* What: Sister Card Div Lilah Element. Why: Lilah gets a card of her own. How: This stacks her photo above her details, with her own accent. */ }


							<div>{ /* What: Sister Image Div Element. Why: The photo has its own row. How: This holds Lilah's round frame, with no styling of its own. */ }


								<div className={ cssModObj.sisFraDiv }>{ /* What: Sister Frame Div Element. Why: Each sister's photo sits in a round frame. How: This frames Lilah's photo. */ }


									<img
										className={ cssModObj.sisPhoIma }

										height={ PHO_SIZ_OBJ[ 'lilah' ].heiNum }
										loading='lazy'
										sizes={ SIS_SIZ_STR }
										src={ lilWebUrl }
										srcSet={ souSetFun( 'lilah', { '' : lilWebUrl, '-medium' : limWebUrl, '-small' : lisWebUrl }, PHO_SIZ_OBJ ) }
										width={ PHO_SIZ_OBJ[ 'lilah' ].widNum }

										alt='Picture of Lilah, the older sister'
									/>{ /* What: Sister Photo Image Element. Why: Lilah's card shows her. How: This loads her photo only as it nears the screen, in the smallest of its three copies that's sharp there, and gives its own width and height, so the circle doesn't shift when it arrives. */ }


								</div>


							</div>


							<div>{ /* What: Sister Content Div Element. Why: The details read as one column. How: This stacks Lilah's badge, name, description, and traits, with no styling of its own. */ }


								<div className={ cssModObj.sisBadDiv }>The Older Sister</div>{ /* What: Sister Badge Div Element. Why: The badge says where Lilah stands in the family. How: This shows it above her name. */ }

								<h3 className={ cssModObj.sisNamHea }>Lilah</h3>{ /* What: Sister Name Heading Element. Why: The card is named for Lilah. How: This shows her name. */ }

								<p className={ cssModObj.sisTexPar }>{ /* What: Sister Text Paragraph Element. Why: The card describes Lilah's personality. How: This shows a short paragraph. */ }
									Lilah is the first-born bear and she owns the title with grace and flair.
									She loves being the center of attention and has mastered the art of the
									perfect pose, whether it’s for a silly video or a heartfelt moment. Lilah
									is the one who sets the tone, and her little sister Norah always follows her lead.
								</p>

								<div className={ cssModObj.sisTraDiv }>{ /* What: Sister Traits Div Element. Why: Three traits sum Lilah up at a glance. How: This sets them in a row of chips, wrapping onto more lines at about 870px to 769px wide and at about 600px and below. */ }


									<span className={ cssModObj.sisTraSpa }><span aria-hidden='true'>🎀</span> Fashion forward</span>{ /* What: Sister Trait Span Element. Why: Each trait is a chip. How: This shows the "Fashion forward" chip, its emoji hidden from screen readers. */ }

									<span className={ cssModObj.sisTraSpa }><span aria-hidden='true'>📸</span> Natural model</span>{ /* What: Sister Trait Span Element. Why: Each trait is a chip. How: This shows the "Natural model" chip, its emoji hidden from screen readers. */ }

									<span className={ cssModObj.sisTraSpa }><span aria-hidden='true'>💕</span> Total sweetheart</span>{ /* What: Sister Trait Span Element. Why: Each trait is a chip. How: This shows the "Total sweetheart" chip, its emoji hidden from screen readers. */ }


								</div>


							</div>


						</div>



						<div className={` ${ cssModObj.sisCarDiv }   ${ cssModObj.sisCarDivNorah } `}>{ /* What: Sister Card Div Norah Element. Why: Norah gets a card of her own. How: This stacks her photo above her details, with her own accent. */ }


							<div>{ /* What: Sister Image Div Element. Why: The photo has its own row. How: This holds Norah's round frame, with no styling of its own. */ }


								<div className={ cssModObj.sisFraDiv }>{ /* What: Sister Frame Div Element. Why: Each sister's photo sits in a round frame. How: This frames Norah's photo. */ }


									<img
										className={ cssModObj.sisPhoIma }

										height={ PHO_SIZ_OBJ[ 'norah' ].heiNum }
										loading='lazy'
										sizes={ SIS_SIZ_STR }
										src={ norWebUrl }
										srcSet={ souSetFun( 'norah', { '' : norWebUrl, '-medium' : nomWebUrl, '-small' : nosWebUrl }, PHO_SIZ_OBJ ) }
										width={ PHO_SIZ_OBJ[ 'norah' ].widNum }

										alt='Picture of Norah, the younger sister'
									/>{ /* What: Sister Photo Image Element. Why: Norah's card shows her. How: This loads her photo only as it nears the screen, in the smallest of its three copies that's sharp there, and gives its own width and height, so the circle doesn't shift when it arrives. */ }


								</div>


							</div>


							<div>{ /* What: Sister Content Div Element. Why: The details read as one column. How: This stacks Norah's badge, name, description, and traits, with no styling of its own. */ }


								<div className={` ${ cssModObj.sisBadDiv }   ${ cssModObj.sisBadDivNorah } `}>The Little Sister</div>{ /* What: Sister Badge Div Norah Element. Why: The badge says where Norah stands in the family. How: This shows it above her name, in her own accent. */ }

								<h3 className={ cssModObj.sisNamHea }>Norah</h3>{ /* What: Sister Name Heading Element. Why: The card is named for Norah. How: This shows her name. */ }

								<p className={ cssModObj.sisTexPar }>{ /* What: Sister Text Paragraph Element. Why: The card describes Norah's personality. How: This shows a short paragraph. */ }
									Norah may be the younger sibling, but she has just as much personality packed
									into her fluffy frame. She’s playful, goofy, and loves to steal the spotlight
									just when you least expect it. Norah brings the chaos, the comedy, and all of
									the heart to every Bernie Bears moment.
								</p>

								<div className={ cssModObj.sisTraDiv }>{ /* What: Sister Traits Div Element. Why: Three traits sum Norah up at a glance. How: This sets them in a row of chips, wrapping onto more lines at about 870px to 769px wide and at about 600px and below. */ }


									<span className={ cssModObj.sisTraSpa }><span aria-hidden='true'>😂</span> Class clown</span>{ /* What: Sister Trait Span Element. Why: Each trait is a chip. How: This shows the "Class clown" chip, its emoji hidden from screen readers. */ }

									<span className={ cssModObj.sisTraSpa }><span aria-hidden='true'>🏃</span> Always zooming</span>{ /* What: Sister Trait Span Element. Why: Each trait is a chip. How: This shows the "Always zooming" chip, its emoji hidden from screen readers. */ }

									<span className={ cssModObj.sisTraSpa }><span aria-hidden='true'>🐾</span> Troublemaker</span>{ /* What: Sister Trait Span Element. Why: Each trait is a chip. How: This shows the "Troublemaker" chip, its emoji hidden from screen readers. */ }


								</div>


							</div>


						</div>


					</div>


				</section>



				<section className={ cssModObj.aboFacSec }>{ /* What: About Facts Section Element. Why: The page closes on quick facts about the girls. How: This holds them on a gradient band. */ }


					<div className={ cssModObj.facInnDiv }>{ /* What: Facts Inner Div Element. Why: The facts sit in the page's centered column. How: This holds the heading and the grid. */ }


						<h2 className={ cssModObj.facTitHea }>Fun Facts</h2>{ /* What: Facts Title Heading Element. Why: The facts need a heading that reads on the gradient. How: This names them in the main text color. */ }


						<div className={ cssModObj.facGriDiv }>{ /* What: Facts Grid Div Element. Why: The facts sit in a grid of six columns, three at about 1,140px wide and below, two at about 570px and below, and one at about 380px and below. How: This lays them out. */ }


							{ FUN_FAC_ARR.map( ( funFacObj ) => ( // What: Fun Fact Map. Why: Each row of FUN_FAC_ARR gets a card. How: This renders one card per row.


								<div
									key={ funFacObj.labStr }

									className={ cssModObj.facCarDiv }
								>{ /* What: Fact Card Div Element. Why: Each fact is a card. How: This stacks the fact's emoji, value, and label. */ }


									<span
										className={ cssModObj.facIcoSpa }

										aria-hidden='true'
									>{ funFacObj.icoStr }</span>{ /* What: Fact Icon Span Element. Why: Each fact opens with an emoji. How: This shows the row's emoji, hidden from screen readers as decoration. */ }

									<span className={ cssModObj.facValSpa }>{ funFacObj.facStr }</span>{ /* What: Fact Value Span Element. Why: The fact itself is the card's focus. How: This shows the row's fact. */ }

									<span className={ cssModObj.facLabSpa }>{ funFacObj.labStr }</span>{ /* What: Fact Label Span Element. Why: Each fact says what it's about. How: This shows the row's label under the fact. */ }


								</div>


							))}


						</div>


					</div>


				</section>


			</div>


		</>


	);


}

// #endregion AboPagCom

// #endregion Components



// #region Exports

export { AboPagCom }; // What: Named Export. Why: The About route renders this page. How: This exports AboPagCom.

// #endregion Exports


