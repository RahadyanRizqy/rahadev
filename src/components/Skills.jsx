import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { gsap } from '../anim.js';
import { SectionHeader } from './About.jsx';
import { visible, safeUrl, isExternal, iconClass, prefersReducedMotion } from '../lib.jsx';

export default function Skills({ content }) {
    const skills = content.skills || {};
    const root = useRef(null);
    const grid = useRef(null);
    const categories = visible(skills.categories);
    const items = useMemo(() => visible(skills.items), [skills.items]);
    const [category, setCategory] = useState('all');
    const [query, setQuery] = useState('');

    useEffect(() => {
        if (category !== 'all' && !categories.some((c) => c.id === category)) setCategory('all');
    }, [categories, category]);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return items.filter((item) => {
            const inCategory = category === 'all' || item.category === category;
            const haystack = `${item.keywords || ''} ${item.name || ''}`.toLowerCase();
            return inCategory && (!q || haystack.includes(q));
        });
    }, [items, category, query]);

    useLayoutEffect(() => {
        const els = Array.from(root.current.querySelectorAll('[data-reveal]'));
        if (!els.length) return undefined;
        if (prefersReducedMotion()) {
            gsap.set(els, { autoAlpha: 1, y: 0 });
            return undefined;
        }
        const ctx = gsap.context(() => {
            gsap.set(els, { autoAlpha: 0, y: 24 });
            gsap.to(els, {
                autoAlpha: 1,
                y: 0,
                duration: 0.5,
                stagger: 0.06,
                ease: 'power2.out',
                scrollTrigger: { trigger: root.current, start: 'top 80%', once: true }
            });
        }, root);
        return () => ctx.revert();
    }, []);

    useLayoutEffect(() => {
        if (!grid.current || prefersReducedMotion()) return undefined;
        const ctx = gsap.context(() => {
            gsap.fromTo(
                grid.current.children,
                { autoAlpha: 0, y: 14, scale: 0.9 },
                { autoAlpha: 1, y: 0, scale: 1, duration: 0.35, ease: 'power2.out', stagger: { each: 0.02, from: 'start' }, overwrite: true, scrollTrigger: { trigger: grid.current, start: 'top 90%', once: true } }
            );
        }, grid);
        return () => ctx.revert();
    }, [category, query]);

    const reset = () => {
        setQuery('');
        setCategory('all');
    };

    return (
        <section id="skills" ref={root} className="border-t border-border-soft bg-gradient-to-b from-bg to-bg-alt pt-[56px] pb-[clamp(76px,10vw,76px)]">
            <div className="mx-auto max-w-[1120px] px-6">
                <SectionHeader section={skills} />

                <div data-reveal className="mb-4 flex flex-wrap items-center justify-between gap-4">
                    <div id="skill-filters" role="group" aria-label="Filter tech stack by category" className="flex flex-wrap gap-2">
                        <button type="button" className={`chip${category === 'all' ? ' is-active' : ''}`} aria-pressed={category === 'all'} data-filter="all" onClick={() => setCategory('all')}>
                            All
                        </button>
                        {categories.map((c) => (
                            <button
                                key={c.id}
                                type="button"
                                className={`chip${category === c.id ? ' is-active' : ''}`}
                                aria-pressed={category === c.id}
                                data-filter={c.id}
                                onClick={() => setCategory(c.id)}
                            >
                                {c.label}
                            </button>
                        ))}
                    </div>
                    <div className="relative min-w-[200px] flex-[0_1_250px]">
                        <i className="fas fa-search pointer-events-none absolute top-1/2 left-[0.95rem] -translate-y-1/2 text-[0.82rem] text-dim" aria-hidden="true" />
                        <label className="sr-only" htmlFor="skill-search">
                            Search tech stack
                        </label>
                        <input
                            type="search"
                            id="skill-search"
                            className="search-input"
                            placeholder={skills.searchPlaceholder || 'Search tech...'}
                            autoComplete="off"
                            spellCheck="false"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                    </div>
                </div>

                <p className="mb-[1.9rem] text-center font-code text-[0.76rem] text-dim" aria-live="polite">
                    Showing {filtered.length} of {items.length} technologies
                </p>

                <div ref={grid} className="mx-auto flex max-w-[880px] flex-wrap justify-center gap-[0.85rem]">
                    {filtered.map((item) => {
                        const url = safeUrl(item.url);
                        return (
                            <a
                                key={`${item.name}-${item.icon}`}
                                href={url}
                                {...(isExternal(url) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                                className="skill-icon"
                                data-category={item.category}
                                data-name={item.keywords || item.name}
                                data-tip={item.name}
                                aria-label={item.ariaLabel || item.name}
                            >
                                <img src={safeUrl(item.icon)} alt="" width="48" height="48" loading="lazy" decoding="async" />
                            </a>
                        );
                    })}
                </div>

                {!filtered.length ? (
                    <p className="mt-8 text-center text-[0.88rem] text-mark">
                        {skills.emptyText || 'No technologies found.'}{' '}
                        <button type="button" className="cursor-pointer bg-transparent text-blue underline" onClick={reset}>
                            Reset filters
                        </button>
                    </p>
                ) : null}
            </div>
        </section>
    );
}
