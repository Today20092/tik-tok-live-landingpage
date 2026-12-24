// The homepage's motion, in one place. Two kinds only:
// - Arrivals play once when they come into view and always finish, so nothing
//   rests half-turned where the scroll happened to stop.
// - The full-width photos drift with the scroll, behind their words.
// Content is complete without it: these only change how things arrive.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { windowLight } from './window-light';

gsap.registerPlugin(ScrollTrigger);

const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector);
/** Plays once when `trigger` is a little way into the screen. */
const onceSeen = (trigger: Element) => ({
  trigger,
  start: 'top 85%',
  once: true,
});

gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  // Long and soft: most of the way at once, then a slow settle.
  gsap.defaults({ duration: 1.5, ease: 'expo.out' });

  const light = document.querySelector<HTMLElement>('.home-welcome_light');
  if (light && !light.querySelector('canvas'))
    windowLight(light).catch(() => {
      /* The photo is already there. */
    });

  for (const scene of all('.scene'))
    gsap.fromTo(
      scene.querySelector('img'),
      { scale: 1.16, yPercent: -5 },
      {
        scale: 1.06,
        yPercent: 5,
        ease: 'none',
        scrollTrigger: {
          trigger: scene,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.2,
        },
      }
    );

  // Books turn in and close. The CSS owns the resting pose and hover.
  for (const book of all('.book3d_body'))
    gsap
      .timeline({
        defaults: { duration: 2, clearProps: 'transform' },
        scrollTrigger: onceSeen(book.parentElement!),
      })
      .from(book, { rotationY: 52 })
      .from(book.querySelector('.book3d_front'), { rotationY: -22 }, 0);

  // One shooting star over the desert.
  for (const star of all('.scene_star'))
    gsap
      .timeline({
        scrollTrigger: { trigger: star, start: 'top 60%', once: true },
      })
      .fromTo(
        star,
        { x: 260, y: -115 },
        { x: -340, y: 150, duration: 1.3, ease: 'power1.in' }
      )
      .to(star, { opacity: 0.9, duration: 0.35, ease: 'none' }, 0)
      .to(star, { opacity: 0, duration: 0.5, ease: 'none' }, 0.8);

  // The last light comes up as the visitor reaches it.
  for (const end of all('[data-live-end] .scene_photo'))
    gsap.from(end, {
      opacity: 0.15,
      duration: 2.6,
      ease: 'power2.out',
      scrollTrigger: { trigger: end, start: 'top 70%', once: true },
    });

  // Looking into the openings: scrolling looks up and down, a mouse looks
  // sideways. CSS turns `--look-x` and `--look-y` (-1 to 1) into movement.
  for (const opening of all('.message_window, .questions_photo, .article-tile'))
    gsap.fromTo(
      opening,
      { '--look-y': 1 },
      {
        '--look-y': -1,
        ease: 'none',
        scrollTrigger: {
          trigger: opening,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.2,
        },
      }
    );
  const looking = all(
    '.message_prophets, .questions_photo, .article-tiles, .night-sky_view'
  );
  const look = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    const x = 1 - (event.clientX / innerWidth) * 2;
    for (const place of looking)
      if (ScrollTrigger.isInViewport(place))
        gsap.to(place, { '--look-x': x, duration: 1.2, overwrite: 'auto' });
  };
  addEventListener('pointermove', look, { passive: true });

  // The page's big moment: light falls from the One God, then the windows
  // light up one after another, in the order the prophets came.
  for (const beam of all('.message_beam'))
    gsap.from(beam, {
      opacity: 0,
      scale: 0.6,
      transformOrigin: beam.matches('.message_beam--down')
        ? '50% 100%'
        : '50% 0%',
      scrollTrigger: onceSeen(beam),
    });
  const windows = all('.message_light');
  gsap.set(windows, { opacity: 0.12 });
  ScrollTrigger.batch(windows, {
    start: 'top 85%',
    once: true,
    onEnter: (seen) =>
      gsap.to(seen, {
        opacity: 1,
        duration: 1.8,
        ease: 'power2.out',
        stagger: 0.22,
      }),
  });

  // A quiet lift for the article covers.
  const covers = '.article-tile .article-cover';
  gsap.set(covers, { y: 36 });
  ScrollTrigger.batch(covers, {
    start: 'top 92%',
    once: true,
    onEnter: (seen) => gsap.to(seen, { y: 0, stagger: 0.12 }),
  });

  // The postcards start as one stack and fan out.
  const cards = all('.postcard-fan img');
  if (cards.length === 3) {
    const fan = gsap.timeline({ scrollTrigger: onceSeen(cards[1]) });
    fan
      .from(cards[0], { xPercent: 82, rotation: 9 }, 0)
      .from(cards[2], { xPercent: -82, rotation: -9 }, 0);
  }
  return () => removeEventListener('pointermove', look);
});

// Opening an answer or a shop list moves everything below it.
document.addEventListener(
  'toggle',
  () => gsap.delayedCall(0.6, () => ScrollTrigger.refresh()),
  true
);
