import { useLayoutEffect, useRef } from 'react';
import { gsap, ScrollTrigger, useSectionReveal } from '../anim.js';
import { visible, iconClass, prefersReducedMotion } from '../lib.jsx';

function StatCard({ stat }) {
    const ref = useRef(null);
    const value = Number(stat.value) || 0;
    const suffix = stat.suffix || '';

    useLayoutEffect(() => {
        const el = ref.current.querySelector('.stat-value');
        if (!el) return undefined;
        if (prefersReducedMotion()) {
            el.textContent = `${value}${suffix}`;
            return undefined;
        }
        const obj = { n: 0 };
        el.textContent = `0${suffix}`;
        const tween = gsap.to(obj, {
            n: value,
            duration: 1.2,
            ease: 'power3.out',
            scrollTrigger: { trigger: ref.current, start: 'top 85%', once: true },
            onUpdate: () => {
                el.textContent = `${Math.round(obj.n)}${suffix}`;
            }
        });
        return () => {
            tween.scrollTrigger && tween.scrollTrigger.kill();
            tween.kill();
        };
    }, [value, suffix]);

    return (
        <div ref={ref} data-reveal className="stat-card">
            <h3>
                <span className="stat-value">{value}{suffix}</span>
            </h3>
            <p className="text-right text-[0.86rem] text-mark">{stat.label}</p>
        </div>
    );
}

function SectionHeader({ section }) {
    return (
        <header data-reveal className="mb-12 max-w-[720px]">
            <span className="section-eyebrow mb-[0.8rem] inline-flex items-center gap-[0.6rem] font-code text-[0.78rem] font-semibold uppercase tracking-[0.12em] text-blue">
                {section.eyebrow}
            </span>
            <h2 className="section-title mb-[0.7rem] text-[clamp(1.85rem,4vw,2.55rem)] font-bold tracking-[-0.02em]">{section.title}</h2>
            {section.subtitle ? <p className="text-[1rem] text-mark">{section.subtitle}</p> : null}
        </header>
    );
}

export { StatCard, SectionHeader };

export default function About({ content }) {
    const about = content.about || {};
    const root = useRef(null);
    useSectionReveal(root, [about]);
    const paragraphs = Array.isArray(about.paragraphs) ? about.paragraphs : [];
    const interests = visible(about.interests);
    const stats = visible(about.stats);
    const terminal = about.terminal || {};
    const lines = Array.isArray(terminal.lines) ? terminal.lines : [];

    return (
        <section id="about" ref={root} className="border-t border-border-soft bg-bg-alt pt-[56px] pb-[clamp(76px,10vw,76px)]">
            <div className="mx-auto max-w-[1120px] px-6">
                <SectionHeader section={about} />

                <div className="grid items-start gap-[clamp(2rem,5vw,4.2rem)] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
                    <div data-reveal>
                        {paragraphs.map((p, i) => (
                            <p key={i} className="mb-[1.3rem] text-[1rem] leading-[1.9] text-mark">
                                {p}
                            </p>
                        ))}
                        <div className="mt-[1.7rem] flex flex-wrap gap-[0.6rem]" aria-label="Interests">
                            {interests.map((item, i) => (
                                <span key={`${item.label}-${i}`} className="pill">
                                    <i className={`${iconClass(item.icon)} text-[0.8rem] text-blue`} aria-hidden="true" />
                                    {item.label}
                                </span>
                            ))}
                        </div>
                    </div>

                    <aside>
                        <div className="grid gap-[0.85rem]">
                            {stats.map((s, i) => (
                                <StatCard key={`${s.label}-${i}`} stat={s} />
                            ))}
                        </div>

                        <div data-reveal className="terminal-card" aria-label="Current focus">
                            <div className="flex items-center gap-[0.45rem] border-b border-border-soft bg-bg-surface px-4 py-[0.7rem]" aria-hidden="true">
                                <span className="h-[10px] w-[10px] rounded-full bg-red" />
                                <span className="h-[10px] w-[10px] rounded-full bg-yellow" />
                                <span className="h-[10px] w-[10px] rounded-full bg-green" />
                                <span className="ml-2 font-code text-[0.74rem] text-dim">{terminal.title}</span>
                            </div>
                            <pre className="overflow-x-auto px-[1.2rem] py-[1.1rem] font-code text-[0.8rem] leading-[1.95] text-mark">
                                <code>
                                    <span className="font-semibold text-green">$</span> {terminal.command}
                                    {'\n'}
                                    {lines.map((line, i) => (
                                        <span key={i} className="block text-mark">
                                            {line}
                                        </span>
                                    ))}
                                    <span className="font-semibold text-green">$</span>{' '}
                                    <span className="inline-block h-[1.05em] w-[0.55em] translate-y-[0.16em] rounded-[1px] bg-blue [animation:blink_1s_step-end_infinite]" aria-hidden="true" />
                                </code>
                            </pre>
                        </div>
                    </aside>
                </div>
            </div>
        </section>
    );
}
