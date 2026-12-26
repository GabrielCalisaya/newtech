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

    const initCinematicScroll = () => {
        if (!window.gsap || !window.ScrollTrigger || !window.Lenis) return;
        const reduced = prefersReducedMotion.matches;
        if (reduced && matchMedia('(min-width: 768px)').matches) return;
        const lenis = new Lenis({ duration: 1.1, smoothWheel: true, syncTouch: false });
        const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
        requestAnimationFrame(raf);
        if (reduced) return;

        gsap.registerPlugin(ScrollTrigger);
        const mm = gsap.matchMedia();

        const cleanMarks = () => {
            const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
            const nodes = [];
            while (walker.nextNode()) nodes.push(walker.currentNode);
            nodes.forEach((node) => {
                if (node.parentElement?.closest('script, style, svg')) return;
                node.nodeValue = node.nodeValue.replace(/[↗↓→]/g, '');
            });
        };
        cleanMarks();

        mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
            // Keep each scene's content in the visible space below the fixed header.
            const pinStart = (content) => () => {
                const bottom = window.innerHeight - 20;
                const top = Math.max(76, (bottom - content.offsetHeight + 76) / 2);
                return 'top ' + (Math.min(top, bottom - content.offsetHeight) - content.offsetTop) + 'px';
            };
            document.body.classList.add('desktop-motion');
            gsap.to('.story-hero .hero-copy', {
                yPercent: -22, scale: .78, opacity: .25, clipPath: 'inset(0 0 38% 0)',
                scrollTrigger: { trigger: '.story-hero', start: 'top top', end: '+=100%', scrub: 1 }
            });
            gsap.to('.hero-object', {
                yPercent: 30, rotation: 12, scale: 1.22,
                scrollTrigger: { trigger: '.story-hero', start: 'top top', end: '+=100%', scrub: 1 }
            });

            const signals = document.querySelector('.nt-frictions');
            if (signals) {
                const nodes = gsap.utils.toArray(signals.querySelectorAll('.map-node'));
                const timeline = gsap.timeline({ scrollTrigger: { trigger: signals, start: pinStart(signals.querySelector('.nt-wrap')), end: '+=260%', pin: true, scrub: 1, invalidateOnRefresh: true } });
                timeline.to(signals.querySelector('.nt-heading'), { yPercent: -12, opacity: .35, duration: .7 });
                nodes.forEach((node) => timeline.to(node, { opacity: 1, y: 0, scale: 1, duration: .65, ease: 'power3.out' }));
            }

            const architecture = document.querySelector('.nt-system');
            if (architecture) {
                const stages = gsap.utils.toArray(architecture.querySelectorAll('.nt-architecture > div'));
                const timeline = gsap.timeline({ scrollTrigger: { trigger: architecture, start: pinStart(architecture.querySelector('.nt-wrap')), end: '+=240%', pin: true, scrub: 1, invalidateOnRefresh: true } });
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
                        trigger: services, start: pinStart(track),
                        end: () => `+=${move() + window.innerHeight}`,
                        pin: true, scrub: 1, invalidateOnRefresh: true,
                        snap: panels.length > 1 && {
                            snapTo: 1 / (panels.length - 1), directional: false,
                            duration: { min: .15, max: .45 }, delay: .25
                        }
                    }
                });
            }
            const stack = document.querySelector('.nt-stack');
            const original = stack && [...stack.childNodes];
            let skew, onVelocity;
            if (stack) {
                const track = document.createElement('div');
                track.className = 'scroll-marquee-track';
                const content = isEnglish ? 'SOFTWARE · AI · XR · INTEGRATIONS · ' : 'SOFTWARE · IA · XR · INTEGRACIONES · ';
                track.innerHTML = `<span>${content.repeat(3)}</span><span>${content.repeat(3)}</span>`;
                const marquee = document.createElement('div');
                marquee.className = 'scroll-marquee';
                marquee.appendChild(track);
                stack.replaceChildren(marquee);
                let velocity = 0;
                onVelocity = ({ velocity: value }) => { velocity = Math.max(-12, Math.min(12, value)); };
                lenis.on('scroll', onVelocity);
                gsap.to(track, { xPercent: -28, ease: 'none', scrollTrigger: { trigger: stack, start: 'top bottom', end: 'bottom top', scrub: 1 } });
                skew = () => gsap.set(track, { skewX: velocity * -0.15 });
                gsap.ticker.add(skew);
            }

            const photo = document.querySelector('.nt-about img');
            if (photo) gsap.to(photo, { yPercent: -8, ease: 'none', scrollTrigger: { trigger: photo.closest('section'), start: 'top bottom', end: 'bottom top', scrub: 1 } });

            const button = document.querySelector('.magnetic');
            const reset = () => gsap.to(button, { x: 0, y: 0, duration: .6, ease: 'elastic.out(1, .4)', overwrite: 'auto' });
            const follow = (event) => {
                if (event.pointerType !== 'mouse') return;
                // Measure from the untransformed center so motion cannot chase itself.
                const rect = button.getBoundingClientRect();
                const offset = (value, start, size, axis, limit) =>
                    gsap.utils.clamp(-limit, limit, (value - start - size / 2 + gsap.getProperty(button, axis)) * .18);
                gsap.to(button, {
                    x: offset(event.clientX, rect.left, rect.width, 'x', 10),
                    y: offset(event.clientY, rect.top, rect.height, 'y', 5),
                    duration: .35, overwrite: 'auto'
                });
            };
            button?.addEventListener('pointermove', follow);
            button?.addEventListener('pointerleave', reset);
            button?.addEventListener('pointercancel', reset);
            if (button) window.addEventListener('blur', reset);
            return () => {
                document.body.classList.remove('desktop-motion');
                if (stack) {
                    gsap.ticker.remove(skew);
                    lenis.off('scroll', onVelocity);
                    stack.replaceChildren(...original);
                }
                button?.removeEventListener('pointermove', follow);
                button?.removeEventListener('pointerleave', reset);
                button?.removeEventListener('pointercancel', reset);
                window.removeEventListener('blur', reset);
                if (button) {
                    gsap.killTweensOf(button);
                    button.style.removeProperty('transform');
                }
            };
        });

        // Preserve the existing touch interactions on phones.
        mm.add('(max-width: 767px)', () => {
            const photo = document.querySelector('#equipo .nt-about img');
            if (photo) gsap.to(photo, { yPercent: -8, ease: 'none', scrollTrigger: { trigger: '#equipo', start: 'top bottom', end: 'bottom top', scrub: 1 } });
            const button = document.querySelector('.magnetic');
            if (!button) return;
            const move = (event) => {
                const rect = button.getBoundingClientRect();
                gsap.to(button, { x: (event.clientX - rect.left - rect.width / 2) * .18, y: (event.clientY - rect.top - rect.height / 2) * .18, duration: .35 });
            };
            const leave = () => gsap.to(button, { x: 0, y: 0, duration: .6, ease: 'elastic.out(1, .4)' });
            button.addEventListener('pointermove', move);
            button.addEventListener('pointerleave', leave);
            return () => {
                button.removeEventListener('pointermove', move);
                button.removeEventListener('pointerleave', leave);
                gsap.killTweensOf(button);
                button.style.removeProperty('transform');
            };
        });
        window.addEventListener('resize', () => ScrollTrigger.refresh(), { passive: true });
    };

    initCinematicScroll();

    if (!prefersReducedMotion.matches) {
        document.querySelectorAll('.map-node').forEach((node, index) => {
            node.animate(
                [
                    { translate: '0 0' },
                    { translate: index % 2 ? '0 -4px' : '0 4px' },
                    { translate: '0 0' }
                ],
                { duration: 3600 + (index * 320), iterations: Infinity, easing: 'ease-in-out' }
            );
        });
    }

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
