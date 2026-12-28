(() => {
    const isEnglish = document.documentElement.lang === 'en';
    const formEndpoint = 'https://formspree.io/f/mvzydwvv';
    const consentKey = 'newtech-analytics-consent';

    const privacyPanel = document.getElementById('privacy-panel');
    const privacyStatus = document.getElementById('privacy-status');

    const readConsent = () => {
        try {
            return localStorage.getItem(consentKey);
        } catch {
            return null;
        }
    };

    const storeConsent = (value) => {
        try {
            localStorage.setItem(consentKey, value);
        } catch {
            // The preference applies to this visit even when storage is blocked.
        }
    };

    const gtag = (...args) => {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push(args);
    };

    const loadGoogleAnalytics = () => {
        if (window.__newtechGtmLoaded) return;
        window.__newtechGtmLoaded = true;

        gtag('consent', 'default', {
            analytics_storage: 'granted',
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied',
            functionality_storage: 'granted',
            security_storage: 'granted'
        });

        window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
        const tag = document.createElement('script');
        tag.async = true;
        tag.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-NFLJ33HR';
        document.head.appendChild(tag);
    };

    const removeAnalyticsCookies = () => {
        const domains = ['', location.hostname, `.${location.hostname.replace(/^www\./, '')}`];
        document.cookie.split(';').forEach((item) => {
            const name = item.split('=')[0].trim();
            if (!name.startsWith('_ga')) return;
            domains.forEach((domain) => {
                const domainPart = domain ? `; domain=${domain}` : '';
                document.cookie = `${name}=; Max-Age=0; path=/${domainPart}; SameSite=Lax`;
            });
        });
    };

    const showPrivacyPanel = (moveFocus = false) => {
        if (!privacyPanel) return;
        privacyPanel.hidden = false;
        requestAnimationFrame(() => privacyPanel.classList.add('is-visible'));
        if (moveFocus) privacyPanel.querySelector('[data-consent="reject"]')?.focus();
    };

    const hidePrivacyPanel = () => {
        if (!privacyPanel) return;
        privacyPanel.classList.remove('is-visible');
        window.setTimeout(() => {
            privacyPanel.hidden = true;
        }, 220);
    };

    const applyConsent = (consent) => {
        storeConsent(consent);
        if (consent === 'accepted') {
            loadGoogleAnalytics();
        } else {
            if (window.dataLayer) {
                gtag('consent', 'update', {
                    analytics_storage: 'denied',
                    ad_storage: 'denied',
                    ad_user_data: 'denied',
                    ad_personalization: 'denied'
                });
            }
            removeAnalyticsCookies();
        }

        if (privacyStatus) {
            privacyStatus.textContent = consent === 'accepted'
                ? (isEnglish ? 'Analytics enabled.' : 'Analítica habilitada.')
                : (isEnglish ? 'Optional analytics rejected.' : 'Analítica opcional rechazada.');
        }
        hidePrivacyPanel();
    };

    const consent = readConsent();
    if (consent === 'accepted') loadGoogleAnalytics();
    if (consent !== 'accepted' && consent !== 'rejected') showPrivacyPanel();

    document.querySelectorAll('[data-consent]').forEach((button) => {
        button.addEventListener('click', () => {
            applyConsent(button.dataset.consent === 'accept' ? 'accepted' : 'rejected');
        });
    });

    document.querySelectorAll('[data-open-privacy]').forEach((button) => {
        button.addEventListener('click', () => showPrivacyPanel(true));
    });

    const header = document.getElementById('site-header');
    const menuButton = document.querySelector('.menu-button');
    const mobileNav = document.getElementById('mobile-nav');
    const mobileBreakpoint = window.matchMedia('(max-width: 760px)');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const setMenu = (open) => {
        if (!menuButton || !mobileNav) return;
        menuButton.setAttribute('aria-expanded', String(open));
        mobileNav.hidden = !open;
        document.body.classList.toggle('menu-open', open);
    };

    menuButton?.addEventListener('click', () => {
        setMenu(menuButton.getAttribute('aria-expanded') !== 'true');
    });

    mobileNav?.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setMenu(false));
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') setMenu(false);
    });

    mobileBreakpoint.addEventListener('change', (event) => {
        if (!event.matches) setMenu(false);
    });

    const updateHeader = () => header?.classList.toggle('is-scrolled', window.scrollY > 24);
    window.addEventListener('scroll', updateHeader, { passive: true });
    updateHeader();

    const whatsappFloat = document.querySelector('.whatsapp-float');
    if (whatsappFloat) {
        let surfaceFrame = 0;
        const updateWhatsAppSurface = () => {
            const rect = whatsappFloat.getBoundingClientRect();
            const underneath = document.elementsFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)
                .find((element) => !whatsappFloat.contains(element) && element.closest('main, footer'));
            const onOrangeImage = underneath?.closest('.founder-image');
            const onDarkSurface = underneath?.closest('.work, .founder, .site-footer, .invitation-offer, .portrait-frame');
            whatsappFloat.classList.toggle('is-on-dark', Boolean(onDarkSurface && !onOrangeImage));
        };
        const scheduleWhatsAppSurface = () => {
            if (surfaceFrame) return;
            surfaceFrame = window.requestAnimationFrame(() => {
                surfaceFrame = 0;
                updateWhatsAppSurface();
            });
        };
        window.addEventListener('scroll', scheduleWhatsAppSurface, { passive: true });
        window.addEventListener('resize', scheduleWhatsAppSurface);
        scheduleWhatsAppSurface();
    }

    const year = document.getElementById('year');
    if (year) year.textContent = String(new Date().getFullYear());

    const viewer = document.querySelector('.hero-object model-viewer');
    if (viewer) {
        const container = viewer.parentElement;
        const reveal = () => {
            container.classList.remove('model-fallback');
            container.classList.add('model-ready');
        };
        const fallback = () => {
            container.classList.remove('model-ready');
            container.classList.add('model-fallback');
        };
        viewer.addEventListener('progress', ({ detail }) => {
            container.style.setProperty('--loaded', Math.round(detail.totalProgress * 100) + '%');
        });
        viewer.addEventListener('load', reveal);
        viewer.addEventListener('error', fallback);
        if (viewer.loaded) reveal();
        // Keep the logo visible even when WebGL or the viewer module is unavailable.
        setTimeout(() => {
            if (!viewer.loaded) fallback();
        }, 4200);
    }

    const initCinematicScroll = () => {
        if (!window.gsap || !window.ScrollTrigger || !document.querySelector('.story-hero')) return;

        gsap.registerPlugin(ScrollTrigger);
        const mm = gsap.matchMedia();
        ScrollTrigger.saveStyles('.map-node, .nt-architecture > div');

        const isEnglish = document.documentElement.lang === 'en';
        const createMarquee = () => {
            const track = document.createElement('div');
            track.className = 'scroll-marquee-track';
            const content = isEnglish ? 'SOFTWARE · AI · XR · INTEGRATIONS · ' : 'SOFTWARE · IA · XR · INTEGRACIONES · ';
            track.innerHTML = `<span>${content.repeat(3)}</span><span>${content.repeat(3)}</span>`;
            const marquee = document.createElement('div');
            marquee.className = 'scroll-marquee';
            marquee.appendChild(track);
            marquee.setAttribute('aria-hidden', 'true');
            return marquee;
        };

        const cleanMarks = () => {
            const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
            const nodes = [];
            while (walker.nextNode()) nodes.push(walker.currentNode);
            nodes.forEach((node) => {
                if (node.parentElement?.closest('script, style, svg')) return;
                node.nodeValue = node.nodeValue.replace(/[↗↓→]/g, '');
            });
        };
        if (!prefersReducedMotion.matches) cleanMarks();

        mm.add('(prefers-reduced-motion: no-preference)', () => {
            const floats = Array.from(document.querySelectorAll('.map-node'), (node, index) =>
                node.animate(
                    [{ translate: '0 0' }, { translate: index % 2 ? '0 -4px' : '0 4px' }, { translate: '0 0' }],
                    { duration: 3600 + index * 320, iterations: Infinity, easing: 'ease-in-out' }
                )
            );
            return () => floats.forEach((animation) => animation.cancel());
        });

        // Landscape phones can cross the desktop width while still having very little vertical space.
        const motion = '(prefers-reduced-motion: no-preference)';
        mm.add(`(max-width: 900px) and ${motion}, (max-height: 539px) and ${motion}`, () => {
            // Let touch scrolling set the pace. Each card finishes entering before it reaches the header.
            const enter = (selector, from) => {
                document.querySelectorAll(selector).forEach((element) => {
                    gsap.fromTo(element, from, {
                        xPercent: 0, y: 0, scale: 1, opacity: 1, ease: 'power2.out',
                        scrollTrigger: { trigger: element, start: 'top 96%', end: 'top 74%', scrub: true }
                    });
                });
            };
            gsap.to('.hero-copy h1', {
                y: -24, opacity: .65, ease: 'none',
                scrollTrigger: { trigger: '.hero-copy h1', start: 'top top', end: 'bottom top', scrub: true }
            });
            gsap.fromTo('.hero-object', { rotation: -9, scale: .88 }, {
                rotation: 9, scale: 1.08, ease: 'none',
                scrollTrigger: { trigger: '.hero-object', start: 'clamp(top bottom)', end: 'bottom top', scrub: true }
            });
            enter('.map-node', { y: 15, scale: .88, opacity: .2 });
            enter('.nt-architecture > div', { y: 28, opacity: .28 });
            enter('.nt-offers article', { xPercent: 7, opacity: .35 });
            gsap.to('.nt-about img', {
                yPercent: -5, ease: 'none',
                scrollTrigger: { trigger: '.nt-about', start: 'top bottom', end: 'bottom top', scrub: true }
            });
            const stack = document.querySelector('.nt-stack');
            if (!stack) return;
            const marquee = createMarquee();
            stack.prepend(marquee);
            gsap.to(marquee.firstElementChild, {
                xPercent: -28, ease: 'none',
                scrollTrigger: { trigger: marquee, start: 'top bottom', end: 'bottom top', scrub: true }
            });
            return () => marquee.remove();
        });

        mm.add(`(min-width: 901px) and (min-height: 540px) and ${motion}`, () => {
            document.body.classList.add('desktop-motion');
            const lenis = window.Lenis && new Lenis({ duration: .68, smoothWheel: true, syncTouch: false });
            const raf = (time) => lenis.raf(time * 1000);
            if (lenis) gsap.ticker.add(raf);
            gsap.to('.story-hero .hero-copy', {
                yPercent: -22, scale: .78, opacity: .25, clipPath: 'inset(0 0 38% 0)',
                scrollTrigger: { trigger: '.story-hero', start: 'top top', end: '+=100%', scrub: .24 }
            });
            gsap.to('.hero-object', {
                yPercent: 30, rotation: 12, scale: 1.22,
                scrollTrigger: { trigger: '.story-hero', start: 'top top', end: '+=100%', scrub: .24 }
            });

            // Center each pinned scene in the space below the fixed header.
            const pinScene = (section, content, distance) => ({
                trigger: section, pin: true, scrub: .24, invalidateOnRefresh: true,
                start: () => {
                    const header = document.querySelector('.site-header').offsetHeight + 12;
                    const available = window.innerHeight - header - 18;
                    const top = header + (available - content.offsetHeight) / 2;
                    return 'top ' + (top - content.offsetTop) + 'px';
                },
                end: () => '+=' + Math.round(window.innerHeight * distance)
            });

            const signals = document.querySelector('.nt-frictions');
            if (signals) {
                const nodes = signals.querySelectorAll('.map-node');
                const timeline = gsap.timeline({ scrollTrigger: pinScene(signals, signals.querySelector('.nt-wrap'), 1.1) });
                timeline.to(signals.querySelector('.nt-heading'), { yPercent: -12, opacity: .65, duration: .45 });
                nodes.forEach((node) => timeline.to(node, { opacity: 1, y: 0, scale: 1, duration: .65, ease: 'power3.out' }));
            }

            const architecture = document.querySelector('.nt-system');
            if (architecture) {
                const stages = architecture.querySelectorAll('.nt-architecture > div');
                const timeline = gsap.timeline({ scrollTrigger: pinScene(architecture, architecture.querySelector('.nt-wrap'), 1) });
                timeline.to(architecture, { '--architecture-progress': '100%', duration: 1 }, 0);
                stages.forEach((stage) => timeline.to(stage, { opacity: 1, y: 0, duration: .55 }, '<.35'));
            }

            const services = document.querySelector('#capacidades, #capabilities');
            const track = services?.querySelector('.nt-offers');
            if (services && track) {
                const panels = gsap.utils.toArray(track.children);
                const move = () => Math.max(0, track.scrollWidth - services.clientWidth);
                gsap.to(track, {
                    x: () => -move(), ease: 'none',
                    scrollTrigger: {
                        ...pinScene(services, track, Math.max(1, panels.length - 1) * .8),
                        snap: panels.length > 1 && {
                            snapTo: 1 / (panels.length - 1), directional: false,
                            duration: { min: .1, max: .28 }, delay: .15
                        }
                    }
                });
            }

            const stack = document.querySelector('.nt-stack');
            const original = stack && [...stack.childNodes];
            let skew;
            if (stack) {
                const marquee = createMarquee();
                const track = marquee.firstElementChild;
                stack.replaceChildren(marquee);
                let velocity = 0;
                lenis?.on('scroll', ({ velocity: value }) => { velocity = Math.max(-12, Math.min(12, value)); });
                gsap.to(track, { xPercent: -28, ease: 'none', scrollTrigger: { trigger: stack, start: 'top bottom', end: 'bottom top', scrub: .24 } });
                skew = () => gsap.set(track, { skewX: velocity * -.15 });
                gsap.ticker.add(skew);
            }

            const photo = document.querySelector('.nt-about img');
            if (photo) gsap.to(photo, { yPercent: -8, ease: 'none', scrollTrigger: { trigger: photo.closest('section'), start: 'top bottom', end: 'bottom top', scrub: .24 } });

            return () => {
                document.body.classList.remove('desktop-motion');
                if (lenis) {
                    gsap.ticker.remove(raf);
                    lenis.destroy();
                }
                if (stack) {
                    gsap.ticker.remove(skew);
                    stack.replaceChildren(...original);
                }
            };
        });

        document.querySelectorAll('.magnetic').forEach((button) => {
            button.addEventListener('pointermove', (event) => {
                if (event.pointerType !== 'mouse' || prefersReducedMotion.matches) return;
                const rect = button.getBoundingClientRect();
                gsap.to(button, { x: (event.clientX - rect.left - rect.width / 2) * .18, y: (event.clientY - rect.top - rect.height / 2) * .18, duration: .2, overwrite: true });
            });
            button.addEventListener('pointerleave', () => {
                if (!prefersReducedMotion.matches) gsap.to(button, { x: 0, y: 0, duration: .6, ease: 'elastic.out(1, .4)' });
            });
        });
    };

    initCinematicScroll();

    const form = document.getElementById('contact-form');
    const status = document.getElementById('form-status');

    if (!form) return;
    form.noValidate = true;

    form.querySelectorAll('[required]').forEach((field) => {
        const clearError = () => {
            field.removeAttribute('aria-invalid');
            status?.classList.remove('is-error');
        };
        field.addEventListener('input', clearError);
        field.addEventListener('change', clearError);
    });

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (!status) return;

        const required = [...form.querySelectorAll('[required]')];
        const invalid = required.filter((field) => !field.checkValidity());
        required.forEach((field) => field.setAttribute('aria-invalid', String(invalid.includes(field))));

        if (invalid.length) {
            status.textContent = isEnglish
                ? 'Please complete the highlighted fields and accept the privacy notice.'
                : 'Completá los campos marcados y aceptá el aviso de privacidad.';
            status.className = 'form-status is-error';
            invalid[0].focus();
            return;
        }

        const submit = form.querySelector('button[type="submit"]');
        const originalLabel = submit.innerHTML;
        submit.disabled = true;
        submit.setAttribute('aria-busy', 'true');
        submit.textContent = isEnglish ? 'Sending…' : 'Enviando…';
        status.textContent = '';
        status.className = 'form-status';

        try {
            const response = await fetch(form.action || formEndpoint, {
                method: 'POST',
                body: new FormData(form),
                headers: { Accept: 'application/json' }
            });

            if (!response.ok) {
                const error = new Error('Request failed');
                error.status = response.status;
                throw error;
            }

            form.reset();
            status.textContent = form.dataset.success;
            status.className = 'form-status is-success';
            if (window.dataLayer) window.dataLayer.push({ event: 'contact_form_success' });
        } catch (error) {
            status.textContent = error.status === 429
                ? (isEnglish ? 'Too many attempts. Please wait a moment and try again.' : 'Hubo demasiados intentos. Esperá un momento y volvé a probar.')
                : form.dataset.error;
            status.className = 'form-status is-error';
        } finally {
            submit.disabled = false;
            submit.removeAttribute('aria-busy');
            submit.innerHTML = originalLabel;
        }
    });
})();
