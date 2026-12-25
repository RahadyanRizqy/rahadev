import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { gsap } from '../anim.js';
import { SectionHeader } from './About.jsx';
import { visible, safeUrl, assetUrl, isExternal, iconClass, richText, prefersReducedMotion } from '../lib.jsx';

function sizeAttrs(image) {
    const w = Number(image.width);
    const h = Number(image.height);
    return w > 0 && h > 0 ? { width: w, height: h } : {};
}

function ProjectCard({ project, categories }) {
    const category = categories.find((c) => c.id === project.category);
    const image = project.image || {};
    const links = visible(project.links);
    const tech = Array.isArray(project.tech) ? project.tech : [];

    return (
        <article className="project-card" data-category={project.category}>
            {image.src ? (
                <div className="relative aspect-video overflow-hidden bg-[#0b0c14]">
                    <img
                        src={assetUrl(image.src)}
                        alt={image.alt || `${project.title} screenshot`}
                        {...sizeAttrs(image)}
                        loading="lazy"
                        decoding="async"
                        className="block h-full w-full object-cover object-top transition-transform duration-500"
                    />
                    <span className="project-badge">{category ? category.label : project.category}</span>
                </div>
            ) : (
                <div
                    aria-hidden="true"
                    className="relative grid aspect-video place-items-center overflow-hidden"
                    style={{
                        background:
                            'radial-gradient(circle at 30% 20%, rgba(122,162,247,0.28), transparent 55%), radial-gradient(circle at 75% 85%, rgba(187,154,247,0.26), transparent 55%), repeating-linear-gradient(45deg, rgba(122,162,247,0.05) 0 2px, transparent 2px 14px), #141622'
                    }}
                >
                    <i className={`${iconClass(project.placeholderIcon) || 'fas fa-folder-open'} project-placeholder-icon text-[3.2rem] text-[#7aa2f7] opacity-85 transition-transform duration-500`} />
                    <span className="project-badge">{category ? category.label : project.category}</span>
                </div>
            )}
            <div className="flex flex-1 flex-col px-6 pt-6 pb-[1.6rem]">
                <h3 className="mb-[0.6rem] text-[1.22rem] font-bold tracking-[-0.01em] text-fg">{project.title}</h3>
                <p className="mb-[1.1rem] flex-grow text-[0.88rem] leading-[1.7] text-mark">{richText(project.description)}</p>
                <div className="mb-[1.25rem] flex flex-wrap gap-[0.45rem]">
                    {tech.map((t) => (
                        <span key={t} className="tech-tag">
                            {t}
                        </span>
                    ))}
                </div>
                <div className="mt-auto flex flex-wrap gap-[1.1rem] border-t border-dashed border-border-soft pt-4">
                    {links.map((l, i) => {
                        const url = safeUrl(l.url);
                        return (
                            <a key={`${l.label}-${i}`} href={url} className="project-link" {...(isExternal(url) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                                <i className={iconClass(l.icon) || 'fas fa-link'} aria-hidden="true" /> {l.label}
                            </a>
                        );
                    })}
                </div>
            </div>
        </article>
    );
}

export default function Projects({ content }) {
    const projects = content.projects || {};
    const root = useRef(null);
    const grid = useRef(null);
    const categories = visible(projects.categories);
    const items = useMemo(() => visible(projects.items), [projects.items]);
    const [category, setCategory] = useState('all');

    useEffect(() => {
        if (category !== 'all' && !categories.some((c) => c.id === category)) setCategory('all');
    }, [categories, category]);

    const filtered = useMemo(
        () => items.filter((p) => category === 'all' || p.category === category),
        [items, category]
    );

    useLayoutEffect(() => {
        const els = Array.from(root.current.querySelectorAll('[data-reveal]'));
        if (!els.length) return undefined;
        if (prefersReducedMotion()) {
            gsap.set(els, { autoAlpha: 1, y: 0 });
            return undefined;
        }
        const ctx = gsap.context(() => {
            gsap.set(els, { autoAlpha: 0, y: 22 });
            gsap.to(els, {
                autoAlpha: 1,
                y: 0,
                duration: 0.55,
                stagger: 0.07,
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
                { autoAlpha: 0, y: 22, scale: 0.96 },
                { autoAlpha: 1, y: 0, scale: 1, duration: 0.45, ease: 'power2.out', stagger: 0.08, overwrite: true, delay: 0.05, scrollTrigger: { trigger: grid.current, start: 'top 88%', once: true } }
            );
        }, grid);
        return () => ctx.revert();
    }, [category]);

    return (
        <section id="projects" ref={root} className="border-t border-border-soft bg-bg-alt pt-[56px] pb-[clamp(76px,10vw,76px)]">
            <div className="mx-auto max-w-[1120px] px-6">
                <SectionHeader section={projects} />

                <div data-reveal id="project-filters" role="group" aria-label="Filter projects by category" className="mb-4 flex flex-wrap justify-center gap-2">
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

                <p className="mb-[1.9rem] text-center font-code text-[0.76rem] text-dim" aria-live="polite">
                    Showing {filtered.length} of {items.length} projects
                </p>

                <div ref={grid} className="grid items-stretch gap-[1.6rem] [grid-template-columns:repeat(auto-fill,minmax(320px,1fr))]">
                    {filtered.map((project, i) => (
                        <ProjectCard key={`${project.title}-${i}`} project={project} categories={projects.categories || []} />
                    ))}
                </div>

                {!filtered.length ? <p className="mt-8 text-center text-[0.88rem] text-mark">{projects.emptyText || 'No projects found.'}</p> : null}
            </div>
        </section>
    );
}
