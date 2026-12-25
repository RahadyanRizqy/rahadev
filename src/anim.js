import { useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { prefersReducedMotion } from './lib.jsx';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

let cancelScrollListeners = null;

function clearScrollCancelListeners() {
    if (cancelScrollListeners) {
        cancelScrollListeners();
        cancelScrollListeners = null;
    }
}

/**
 * Smoothly animates window scroll to the top (0) or a section selector/element.
 * Uses GSAP ScrollToPlugin with easing and cancels immediately if the user scrolls manually.
 */
export function smoothScrollTo(target) {
    let destY = 0;

    if (target !== 0 && target !== '#home' && target !== '#top') {
        const el = typeof target === 'string' ? document.querySelector(target) : target;
        if (!el) return false;
        const nav = document.querySelector('nav');
        const offset = nav ? nav.offsetHeight : 70;
        destY = Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY - offset));
    }

    const currentY = window.scrollY || window.pageYOffset || 0;
    const distance = Math.abs(destY - currentY);

    clearScrollCancelListeners();
    gsap.killTweensOf(window, 'scrollTo');

    if (prefersReducedMotion() || distance < 2) {
        window.scrollTo(0, destY);
        return true;
    }

    const stopOnUserInput = () => {
        gsap.killTweensOf(window, 'scrollTo');
        clearScrollCancelListeners();
    };
    window.addEventListener('wheel', stopOnUserInput, { passive: true, once: true });
    window.addEventListener('touchstart', stopOnUserInput, { passive: true, once: true });
    cancelScrollListeners = () => {
        window.removeEventListener('wheel', stopOnUserInput);
        window.removeEventListener('touchstart', stopOnUserInput);
    };

    const duration = Math.min(1.15, Math.max(0.55, distance / 1800));
    gsap.to(window, {
        duration,
        ease: 'power3.inOut',
        scrollTo: { y: destY, autoKill: true },
        overwrite: 'auto',
        onComplete: clearScrollCancelListeners,
        onInterrupt: clearScrollCancelListeners
    });
    return true;
}

export function handleHashClick(event, href, onAfter) {
    const url = String(href || '').trim();
    if (!url.startsWith('#') || url.length < 2) {
        if (onAfter) onAfter();
        return;
    }
    const target = document.querySelector(url);
    if (!target) {
        if (onAfter) onAfter();
        return;
    }
    event.preventDefault();
    if (onAfter) onAfter();
    smoothScrollTo(url);
    if (window.location.hash !== url && window.history && window.history.pushState) {
        window.history.pushState(null, '', url);
    }
}

/**
 * Animates every `[data-reveal]` element inside `ref` on scroll with a small stagger.
 * Falls back to immediate visibility when the user prefers reduced motion.
 */
export function useSectionReveal(ref, deps = []) {
    useLayoutEffect(() => {
        const root = ref.current;
        if (!root) return undefined;

        const items = Array.from(root.querySelectorAll('[data-reveal]'));
        if (!items.length) return undefined;

        if (prefersReducedMotion()) {
            gsap.set(items, { autoAlpha: 1, y: 0 });
            return undefined;
        }

        const ctx = gsap.context(() => {
            gsap.set(items, { autoAlpha: 0, y: 26 });
            ScrollTrigger.batch(items, {
                start: 'top 88%',
                once: true,
                onEnter: (batch) =>
                    gsap.to(batch, {
                        autoAlpha: 1,
                        y: 0,
                        duration: 0.65,
                        ease: 'power2.out',
                        stagger: 0.07,
                        overwrite: true
                    })
            });
        }, root);

        return () => ctx.revert();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, deps);
}

export { gsap, ScrollTrigger };
