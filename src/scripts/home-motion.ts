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

  // Books turn in from their spine. The CSS owns the resting pose and hover.
  for (const book of all('.book3d_body'))
    gsap.from(book, {
      rotationY: 58,
      duration: 2,
      clearProps: 'transform',
      scrollTrigger: onceSeen(book.parentElement!),
    });

  for (const arch of all('.questions_photo'))
    gsap.from(arch.querySelector('img'), {
      scale: 1.3,
      yPercent: 8,
      duration: 2.2,
      scrollTrigger: onceSeen(arch),
    });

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
});

// Opening an answer or a shop list moves everything below it.
document.addEventListener('toggle', () => ScrollTrigger.refresh(), true);
