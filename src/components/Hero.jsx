import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, handleHashClick } from '../anim.js';
import { visible, safeUrl, isExternal, iconClass, prefersReducedMotion } from '../lib.jsx';

function useTypewriter(phrases) {
    const [text, setText] = useState(phrases[0] || '');

    useEffect(() => {
        const list = (phrases || []).filter((p) => typeof p === 'string' && p);
        if (!list.length) {
            setText('');
            return undefined;
        }
        if (prefersReducedMotion() || list.length === 1) {
            setText(list[0]);
            return undefined;
        }

        const TYPE_MS = 65;
        const DELETE_MS = 32;
        const HOLD_MS = 1900;
        const GAP_MS = 420;
        let phraseIndex = 0;
        let charIndex = 0;
        let deleting = false;
        let timer = null;

        const step = () => {
            const phrase = list[phraseIndex];
            if (!deleting) {
                charIndex += 1;
                setText(phrase.slice(0, charIndex));
                if (charIndex >= phrase.length) {
                    deleting = true;
                    timer = window.setTimeout(step, HOLD_MS);
                } else {
                    timer = window.setTimeout(step, TYPE_MS + Math.random() * 45);
                }
            } else {
                charIndex -= 1;
                setText(phrase.slice(0, charIndex));
                if (charIndex <= 0) {
                    deleting = false;
                    phraseIndex = (phraseIndex + 1) % list.length;
                    timer = window.setTimeout(step, GAP_MS);
                } else {
                    timer = window.setTimeout(step, DELETE_MS);
                }
            }
        };

        timer = window.setTimeout(step, 900);
        return () => window.clearTimeout(timer);
    }, [phrases]);

    return text;
}

export default function Hero({ content }) {
    const hero = content.hero || {};
    const root = useRef(null);
    const typed = useTypewriter(hero.typedPhrases);
    const socials = visible(hero.socials);
    const badges = (Array.isArray(hero.floatingBadges) ? hero.floatingBadges : []).slice(0, 4);
    const primary = hero.primaryButton || {};
    const secondary = hero.secondaryButton || {};

    useLayoutEffect(() => {
        if (prefersReducedMotion()) return undefined;
        const ctx = gsap.context(() => {
            const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
            tl.from('.hero-eyebrow', { y: 18, autoAlpha: 0, duration: 0.5 })
                .from('.hero-title-line', { y: 38, autoAlpha: 0, duration: 0.7, stagger: 0.12 }, '-=0.25')
                .from('.hero-typed', { y: 14, autoAlpha: 0, duration: 0.45 }, '-=0.35')
                .from('.hero-description', { y: 16, autoAlpha: 0, duration: 0.5 }, '-=0.3')
                .from('.hero-buttons > *, .hero-socials > li', { y: 14, autoAlpha: 0, duration: 0.4, stagger: 0.07 }, '-=0.25')
                .from('.hero-visual', { scale: 0.9, autoAlpha: 0, duration: 0.8 }, 0.15)
                .from('.scroll-cue', { autoAlpha: 0, duration: 0.5 }, '-=0.3');

            gsap.to('.hero-avatar-frame', {
                y: -10,
                repeat: -1,
                yoyo: true,
                duration: 3,
                ease: 'sine.inOut'
            });

            gsap.to(root.current.querySelector('.hero-parallax'), {
                yPercent: 12,
                ease: 'none',
                scrollTrigger: {
                    trigger: root.current,
                    start: 'top top',
                    end: 'bottom top',
                    scrub: true
                }
            });
        }, root);
        return () => ctx.revert();
    }, []);

    return (
        <section id="home" ref={root} className="relative flex min-h-[100svh] items-center overflow-hidden pt-[108px] md:pt-[116px] pb-20">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10"
                style={{
                    background:
                        'radial-gradient(ellipse at 20% 10%, var(--c-glow-1), transparent 55%), radial-gradient(ellipse at 80% 90%, var(--c-glow-2), transparent 55%)'
                }}
            />
            <div className="relative z-[1] mx-auto w-full max-w-[1120px] px-6 pt-4 md:pt-6">
                <div className="grid items-center gap-[clamp(2rem,6vw,5rem)] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
                    <div className="min-w-0 hero-parallax">
                        <p className="hero-eyebrow mb-6 inline-flex items-center gap-2 rounded-full border border-border-soft bg-[var(--c-chip)] px-[0.95rem] py-[0.4rem] font-code text-[0.82rem] text-mark">
                            <span className="font-semibold text-green" aria-hidden="true">$</span>
                            {hero.eyebrow}
                        </p>
                        <h1 className="mb-[0.9rem] text-[clamp(2.3rem,5.4vw,3.9rem)] font-bold leading-[1.12] tracking-[-0.03em]">
                            <span className="hero-title-line block">
                                <span className="gradient-text">{hero.titleHighlight}</span>
                            </span>
                            <span className="hero-title-line block">{hero.titleRest}</span>
                        </h1>
                        <p className="hero-typed mb-[1.1rem] min-h-[1.8em] font-code text-[clamp(0.95rem,1.6vw,1.12rem)] font-medium text-cyan" aria-hidden="true">
                            <span className="mr-[0.15rem] text-purple">&gt;</span>
                            <span>{typed}</span>
                            <span className="ml-[3px] inline-block h-[1.1em] w-[0.55em] translate-y-[0.18em] rounded-[1px] bg-blue align-baseline [animation:blink_1s_step-end_infinite]" />
                        </p>
                        <p className="hero-description mb-[1.9rem] max-w-[56ch] text-[1.02rem] leading-[1.8] text-mark">
                            {hero.description}
                        </p>
                        <div className="hero-buttons mb-[1.7rem] flex flex-wrap gap-[0.9rem]">
                            <a href={safeUrl(primary.href)} className="btn btn-primary" onClick={(e) => handleHashClick(e, safeUrl(primary.href))}>
                                {primary.label}
                                <i className="fas fa-arrow-right" aria-hidden="true" />
                            </a>
                            <a href={safeUrl(secondary.href)} className="btn btn-secondary" onClick={(e) => handleHashClick(e, safeUrl(secondary.href))}>
                                {secondary.label}
                            </a>
                        </div>
                        <ul className="hero-socials flex gap-[0.65rem]" aria-label="Social links">
                            {socials.map((s) => {
                                const url = safeUrl(s.url);
                                return (
                                    <li key={`${s.title}-${s.url}`}>
                                        <a
                                            href={url}
                                            {...(isExternal(url) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                                            aria-label={s.ariaLabel || s.title}
                                            title={s.title}
                                            className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-[10px] border border-border-soft bg-bg-elev text-[1rem] text-mark transition-[color,border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-blue hover:text-blue hover:shadow-[0_8px_20px_var(--c-glow-blue)]"
                                        >
                                            <i className={iconClass(s.icon)} aria-hidden="true" />
                                        </a>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>

                    <div className="hero-visual min-w-0 text-center">
                        <div className="hero-avatar relative mx-auto mb-[1.6rem] grid aspect-square w-[min(310px,76vw)] place-items-center">
                            <span
                                aria-hidden="true"
                                className="pointer-events-none absolute -inset-4 rounded-full border border-dashed border-border-soft [animation:spin_36s_linear_infinite] before:absolute before:top-[-5px] before:left-1/2 before:-ml-[5px] before:h-[10px] before:w-[10px] before:rounded-full before:bg-blue before:shadow-[0_0_12px_var(--c-blue)]"
                            />
                            <span
                                aria-hidden="true"
                                className="pointer-events-none absolute -inset-[34px] rounded-full border border-[var(--c-grid)] [animation:spin_60s_linear_infinite_reverse] before:absolute before:bottom-[14%] before:left-[8%] before:h-[7px] before:w-[7px] before:rounded-full before:bg-purple before:shadow-[0_0_12px_var(--c-purple)]"
                            />
                            <div className="hero-avatar-frame relative z-[2] h-full w-full rounded-full bg-gradient-to-br from-blue to-purple p-[5px] shadow-[0_0_0_9px_var(--c-glow-1),0_26px_60px_var(--c-glow-blue)]">
                                <img
                                    src={safeUrl(hero.avatar && hero.avatar.src)}
                                    alt={(hero.avatar && hero.avatar.alt) || ''}
                                    width="320"
                                    height="320"
                                    fetchPriority="high"
                                    className="block h-full w-full rounded-full border-[5px] border-bg object-cover"
                                />
                            </div>
                            {badges.map((src, i) => (
                                <span
                                    key={src}
                                    aria-hidden="true"
                                    className={`absolute z-[3] grid h-[46px] w-[46px] place-items-center rounded-[13px] border border-border-soft bg-bg-elev shadow-[var(--shadow)] [animation:float_5s_ease-in-out_infinite] ${
                                        i === 0 ? '-left-[3%] -top-[2%]' : ''
                                    } ${i === 1 ? 'left-[-9%] bottom-[9%] [animation-delay:-1.4s]' : ''} ${
                                        i === 2 ? 'right-[-7%] top-[13%] [animation-delay:-2.8s]' : ''
                                    } ${i === 3 ? '-bottom-[1%] -right-[2%] [animation-delay:-4s]' : ''}`}
                                >
                                    <img src={safeUrl(src)} alt="" width="24" height="24" className="h-6 w-6 object-contain" />
                                </span>
                            ))}
                        </div>
                        <h2 className="gradient-text mb-[0.35rem] text-[clamp(1.05rem,2vw,1.28rem)] font-semibold tracking-[-0.01em]">{hero.name}</h2>
                        <p className="font-code text-[0.76rem] uppercase tracking-[0.16em] text-dim">{hero.roleTag}</p>
                    </div>
                </div>

                <a
                    href="#about"
                    aria-label="Scroll to About section"
                    onClick={(e) => handleHashClick(e, '#about')}
                    className="scroll-cue absolute left-1/2 bottom-[22px] flex -translate-x-1/2 flex-col items-center gap-[0.55rem] font-code text-[0.68rem] uppercase tracking-[0.22em] text-dim no-underline transition-colors hover:text-blue"
                >
                    <span>scroll</span>
                    <span className="relative h-[42px] w-px overflow-hidden bg-border-soft">
                        <span className="absolute top-0 left-0 h-[45%] w-full bg-blue [animation:scrollLine_1.8s_ease-in-out_infinite]" />
                    </span>
                </a>
            </div>
        </section>
    );
}
