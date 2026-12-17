(function () {
  'use strict';
  if (!window.Lenis || !window.gsap || !window.ScrollTrigger) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lenis = new Lenis({ duration: 1.15, smoothWheel: true, syncTouch: false });
  function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
  requestAnimationFrame(raf);

  if (reduceMotion) return;
  gsap.registerPlugin(ScrollTrigger);
  document.querySelectorAll('.nt-section, .nt-console, .nt-hero-foot, .contact-form').forEach((element) => {
    element.classList.add('motion-reveal');
    gsap.to(element, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: element, start: 'top 88%', once: true } });
  });
  document.querySelectorAll('.map-node, .nt-offers article, .case-study, .method-steps li').forEach((element, index) => {
    element.classList.add('motion-float');
    gsap.fromTo(element, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: .65, delay: (index % 4) * .08, ease: 'power2.out', scrollTrigger: { trigger: element, start: 'top 91%', once: true } });
  });
  gsap.to('.map-core', { y: -16, duration: 2.8, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  gsap.to('.nt-hero::after', { xPercent: -8, scrollTrigger: { trigger: '.nt-hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.utils.toArray('.nt-stack-grid > div').forEach((element, index) => gsap.to(element, { y: index % 2 ? -18 : 18, ease: 'none', scrollTrigger: { trigger: '.nt-stack', start: 'top bottom', end: 'bottom top', scrub: 1.2 } }));
  ScrollTrigger.refresh();
})();
