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

    // Desktop has its own scroll effects. Keep the native wheel, hash navigation
    // and hit areas together, including when a window crosses the breakpoint.
    const initDesktopMotion = () => {
        const desktop = matchMedia('(min-width: 768px)');
        const viewer = document.querySelector('.hero-object model-viewer');
        if (!viewer) return;
        const mouse = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
        const reset = () => {
            viewer.style.removeProperty('--tilt-x');
            viewer.style.removeProperty('--tilt-y');
        };
        const move = (event) => {
            if (event.pointerType !== 'mouse') return;
            const rect = viewer.parentElement.getBoundingClientRect();
            const axis = (pos, start, size) => Math.max(-1, Math.min(1, 2 * (pos - start) / size - 1));
            viewer.style.setProperty('--tilt-y', axis(event.clientX, rect.left, rect.width) * 9 + 'deg');
            viewer.style.setProperty('--tilt-x', axis(event.clientY, rect.top, rect.height) * -7 + 'deg');
        };
        const sync = () => {
            if (desktop.matches && mouse.matches) {
                viewer.parentElement.addEventListener('pointermove', move);
                viewer.parentElement.addEventListener('pointerleave', reset);
                window.addEventListener('blur', reset);
            } else {
                viewer.parentElement.removeEventListener('pointermove', move);
                viewer.parentElement.removeEventListener('pointerleave', reset);
                window.removeEventListener('blur', reset);
                reset();
            }
        };
        viewer.addEventListener('error', () => viewer.setAttribute('data-fallback', ''));
        viewer.addEventListener('load', () => viewer.removeAttribute('data-fallback'));
        desktop.addEventListener('change', sync);
        mouse.addEventListener('change', sync);
        sync();
    };

    const initCinematicScroll = () => {
        if (!window.gsap || !window.ScrollTrigger || !window.Lenis) return;
        const reduced = prefersReducedMotion.matches;
        const lenis = new Lenis({ duration: 1.1, smoothWheel: true, syncTouch: false });
        const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
        requestAnimationFrame(raf);
        if (reduced) return;

        gsap.registerPlugin(ScrollTrigger);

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

        document.querySelectorAll('.magnetic').forEach((button) => {
            button.addEventListener('pointermove', (event) => { const rect = button.getBoundingClientRect(); gsap.to(button, { x: (event.clientX - rect.left - rect.width / 2) * .18, y: (event.clientY - rect.top - rect.height / 2) * .18, duration: .35 }); });
            button.addEventListener('pointerleave', () => gsap.to(button, { x: 0, y: 0, duration: .6, ease: 'elastic.out(1, .4)' }));
        });
    };

    const desktopHome = document.querySelector('.story-hero') && matchMedia('(min-width: 768px)').matches;
    if (document.querySelector('.story-hero')) initDesktopMotion();
    if (!desktopHome) initCinematicScroll();

    if (!prefersReducedMotion.matches && window.innerWidth < 768) {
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
