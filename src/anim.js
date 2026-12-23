import { useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './lib.jsx';

gsap.registerPlugin(ScrollTrigger);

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
