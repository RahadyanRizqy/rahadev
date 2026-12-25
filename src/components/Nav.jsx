import { useEffect, useState } from 'react';
import { handleHashClick } from '../anim.js';
import { visible, safeUrl } from '../lib.jsx';

export default function Nav({ content, activeId, theme, onToggleTheme }) {
    const [open, setOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const nav = content.nav || {};
    const links = visible(nav.links);
    const first = links[0];

    const closeNavAndScroll = (event, href) => {
        handleHashClick(event, href, () => {
            document.body.classList.remove('nav-open');
            setOpen(false);
        });
    };

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        document.body.classList.toggle('nav-open', open);
        const onKey = (event) => {
            if (event.key === 'Escape') setOpen(false);
        };
        window.addEventListener('keydown', onKey);
        return () => {
            document.body.classList.remove('nav-open');
            window.removeEventListener('keydown', onKey);
        };
    }, [open]);

    useEffect(() => {
        const media = window.matchMedia('(min-width: 861px)');
        const onChange = (event) => {
            if (event.matches) setOpen(false);
        };
        media.addEventListener('change', onChange);
        return () => media.removeEventListener('change', onChange);
    }, []);

    return (
        <nav
            aria-label="Primary"
            className={`fixed top-0 inset-x-0 z-[1000] border-b border-transparent backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-300 ${
                scrolled ? 'shadow-[0_10px_30px_rgba(0,0,0,0.18)]' : ''
            }`}
            style={{
                backgroundColor: scrolled ? 'var(--c-nav-bg-scrolled)' : 'var(--c-nav-bg)',
                borderBottomColor: scrolled ? 'var(--c-border-soft)' : 'transparent'
            }}
        >
            <div className="mx-auto flex h-[70px] w-full max-w-[1120px] items-center justify-between gap-6 px-6">
                <a
                    href={safeUrl(first ? first.href : '#home')}
                    className="inline-flex items-baseline whitespace-nowrap font-code text-[1.08rem] font-bold tracking-[-0.02em] no-underline"
                    aria-label={nav.logoLabel}
                    onClick={(e) => closeNavAndScroll(e, safeUrl(first ? first.href : '#home'))}
                >
                    <span className="mr-px text-purple">{nav.logoPrompt}</span>
                    <span className="gradient-text">{nav.logoName}</span>
                </a>

                <ul
                    id="nav-menu"
                    className={`${
                        open
                            ? 'flex flex-col gap-4 absolute top-[70px] right-4 left-4 rounded-2xl border border-border-soft bg-bg-elev p-5 shadow-2xl'
                            : 'hidden'
                    } items-center gap-[1.9rem] md:flex md:flex-row md:static md:border-0 md:bg-transparent md:p-0 md:shadow-none`}
                >
                    {links.map((link) => {
                        const active = link.href === `#${activeId}`;
                        return (
                            <li key={`${link.label}-${link.href}`}>
                                <a
                                    href={safeUrl(link.href)}
                                    className={`nav-link${active ? ' active' : ''}`}
                                    aria-current={active ? 'location' : undefined}
                                    onClick={(e) => closeNavAndScroll(e, safeUrl(link.href))}
                                >
                                    {link.label}
                                </a>
                            </li>
                        );
                    })}
                </ul>

                <div className="flex items-center gap-[0.6rem]">
                    <button
                        type="button"
                        className="icon-button group"
                        onClick={onToggleTheme}
                        aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
                        title={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
                    >
                        <i
                            className={`fas ${theme === 'light' ? 'fa-moon' : 'fa-sun'} transition-transform duration-500 group-hover:rotate-[24deg]`}
                            aria-hidden="true"
                        />
                    </button>
                    <button
                        type="button"
                        className="icon-button md:hidden"
                        onClick={() => setOpen((v) => !v)}
                        aria-label="Toggle navigation menu"
                        aria-controls="nav-menu"
                        aria-expanded={open}
                    >
                        <span className="relative block h-[18px] w-[18px]">
                            <span
                                className={`absolute left-0 block h-[2px] w-[18px] rounded bg-fg transition-transform duration-300 ${
                                    open ? 'top-[8px] rotate-45' : 'top-0'
                                }`}
                            />
                            <span
                                className={`absolute left-0 top-[8px] block h-[2px] w-[18px] rounded bg-fg transition-opacity duration-200 ${
                                    open ? 'opacity-0' : 'opacity-100'
                                }`}
                            />
                            <span
                                className={`absolute left-0 block h-[2px] w-[18px] rounded bg-fg transition-transform duration-300 ${
                                    open ? 'top-[8px] -rotate-45' : 'top-[16px]'
                                }`}
                            />
                        </span>
                    </button>
                </div>
            </div>
        </nav>
    );
}
