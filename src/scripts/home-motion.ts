// The homepage's camera: one owner for everything that moves with the scroll.
// Every scene follows the scroll with the same short, soft delay (`scrub`).
// Content is complete without it: these only change how things arrive.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { windowLight } from './window-light';

gsap.registerPlugin(ScrollTrigger);

const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector);
/** Plays while `trigger` travels from `start` to `end`, then stays. */
const arriving = (trigger: Element, start = 'top 95%', end = 'top 45%') => ({
  trigger,
  start,
  end,
  scrub: 0.9,
});
const passing = (trigger: Element) =>
  arriving(trigger, 'top bottom', 'bottom top');

gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  const light = document.querySelector<HTMLElement>('.home-welcome_light');
  if (light && !light.querySelector('canvas'))
    windowLight(light).catch(() => {
      /* The photo is already there. */
    });

  // Full-width photos: the picture sits further away than its words.
  for (const scene of all('.scene')) {
    gsap.fromTo(
      scene.querySelector('img'),
      { scale: 1.22, yPercent: -6 },
      { scale: 1.04, yPercent: 5, ease: 'none', scrollTrigger: passing(scene) }
    );
    gsap.from(scene.querySelector('.scene_text'), {
      y: 90,
      ease: 'power2.out',
      scrollTrigger: arriving(scene, 'top bottom', 'top 20%'),
    });
  }

  for (const book of all('.book_body'))
    gsap.fromTo(
      book,
      { rotationY: 64, rotationX: 6 },
      {
        rotationY: 14,
        rotationX: 0,
        ease: 'power1.out',
        scrollTrigger: arriving(book, 'top bottom', 'center 35%'),
      }
    );

  // The mosque rises into its arch (after Cnippet's scroll-image-reveal).
  for (const arch of all('.questions_photo')) {
    const reveal = gsap.timeline({
      defaults: { ease: 'power2.out' },
      scrollTrigger: arriving(arch, 'top bottom', 'center 55%'),
    });
    reveal
      .fromTo(
        arch,
        { clipPath: 'inset(70% 0% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)' }
      )
      .from(arch.querySelector('img'), { scale: 1.35 }, 0);
  }

  // The windows turn to face the visitor and light in the order the prophets
  // came. Beside each other they need a delay; stacked, the scroll gives it.
  all('.message_window').forEach((arch, index) => {
    const late = innerWidth >= 1024 ? index * 5 : 0;
    const scrollTrigger = arriving(
      arch,
      `top ${100 - late}%`,
      `top ${66 - late}%`
    );
    gsap.from(arch, {
      rotationY: '+=70',
      z: -180,
      ease: 'power2.out',
      scrollTrigger,
    });
    gsap.fromTo(
      arch.querySelector('.message_light'),
      { filter: 'brightness(0.4)' },
      { filter: 'brightness(1)', scrollTrigger: { ...scrollTrigger } }
    );
  });
  for (const beam of all('.message_beam'))
    gsap.from(beam, {
      opacity: 0,
      scaleX: 0.3,
      scrollTrigger: arriving(beam, 'top 90%', 'top 55%'),
    });
  for (const panel of all('.message_one'))
    gsap.from(panel, {
      rotationX: -38,
      y: 70,
      transformPerspective: 900,
      transformOrigin: '50% 0%',
      ease: 'power2.out',
      scrollTrigger: arriving(panel, 'top bottom', 'top 60%'),
    });

  all('.article-tile .article-cover').forEach((cover, index) =>
    gsap.from(cover, {
      rotationY: 55,
      transformPerspective: 800,
      transformOrigin: '0% 50%',
      ease: 'power2.out',
      scrollTrigger: arriving(cover, `top ${100 - index * 5}%`, 'top 60%'),
    })
  );

  // The postcards start as one stack and fan out.
  const cards = all('.postcard-fan img');
  if (cards.length === 3) {
    const scrollTrigger = () =>
      arriving(cards[1].parentElement!, 'top 95%', 'center 50%');
    gsap.from(cards[0], {
      xPercent: 82,
      rotation: 9,
      ease: 'power2.out',
      scrollTrigger: scrollTrigger(),
    });
    gsap.from(cards[2], {
      xPercent: -82,
      rotation: -9,
      ease: 'power2.out',
      scrollTrigger: scrollTrigger(),
    });
  }
});

// Opening an answer or a shop list moves everything below it.
document.addEventListener('toggle', () => ScrollTrigger.refresh(), true);
