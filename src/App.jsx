import { useEffect, useRef, useState } from 'react';
import { smoothScrollTo } from './anim.js';
import Nav from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import About from './components/About.jsx';
import Skills from './components/Skills.jsx';
import Projects from './components/Projects.jsx';
import Contact, { Footer } from './components/Contact.jsx';
import { visible, absoluteUrl } from './lib.jsx';

const THEME_KEY = 'portfolio-theme';

function setMeta(content) {
    const site = content.site || {};
    const base = String(site.url || '').trim() || (window.location.protocol.startsWith('http') ? window.location.origin : '');
    document.title = site.title || '';
    const meta = (selector) => document.querySelector(selector);
    const set = (selector, value) => {
        const el = meta(selector);
        if (el) el.setAttribute('content', value || '');
    };
    set('meta[name="description"]', site.description);
    set('meta[name="author"]', site.author);
    set('meta[name="theme-color"]', document.documentElement.dataset.theme === 'light' ? '#e8eaf2' : site.themeColor || '#1a1b26');
    set('meta[property="og:title"]', site.title);
    set('meta[property="og:description"]', site.ogDescription || site.description);
    set('meta[name="twitter:title"]', site.title);
    set('meta[name="twitter:description"]', site.ogDescription || site.description);
    const canonical = base ? `${base.replace(/\/$/, '')}/` : '/';
    set('meta[property="og:url"]', canonical);
    const canonicalEl = meta('link[rel="canonical"]');
    if (canonicalEl) canonicalEl.setAttribute('href', canonical);
    const ogImage = absoluteUrl(site.ogImage, base);
    set('meta[property="og:image"]', ogImage);
    set('meta[name="twitter:image"]', ogImage);
    let icon = meta('link[rel="icon"]');
    if (!icon) {
        icon = document.createElement('link');
        icon.rel = 'icon';
        document.head.appendChild(icon);
    }
    if (site.favicon) icon.setAttribute('href', site.favicon);
    document.documentElement.lang = site.lang || 'en';
}

export default function App() {
    const [content, setContent] = useState(() => (typeof window !== 'undefined' ? window.__CMS_PREVIEW__ || null : null));
    const [error, setError] = useState('');
    const [theme, setTheme] = useState(() => {
        try {
            return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
        } catch (e) {
            return 'dark';
        }
    });
    const [activeId, setActiveId] = useState('home');
    const [showTop, setShowTop] = useState(false);
    const [toasts, setToasts] = useState([]);
    const toastId = useRef(0);

    useEffect(() => {
        if (window.__CMS_PREVIEW__) return undefined;
        let cancelled = false;
        fetch('/content.json', { cache: 'no-store' })
            .then((res) => {
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res.json();
            })
            .then((data) => {
                if (!cancelled) setContent(data);
            })
            .catch((e) => {
                if (!cancelled) setError(e.message || 'Could not load content');
            });
        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
        try {
            localStorage.setItem(THEME_KEY, theme);
        } catch (e) { /* storage unavailable */ }
        if (content) setMeta({ ...content, site: { ...(content.site || {}) } });
    }, [theme, content]);

    useEffect(() => {
        const sections = Array.from(document.querySelectorAll('main section[id]'));
        let ticking = false;
        const onScroll = () => {
            if (ticking) return;
            ticking = true;
            window.requestAnimationFrame(() => {
                const y = window.scrollY || window.pageYOffset;
                setShowTop(y > 600);

                let current = sections[0] ? sections[0].id : 'home';
                const viewport = window.innerHeight;
                sections.forEach((section) => {
                    if (y >= section.offsetTop - viewport * 0.35) current = section.id;
                });
                if (y + viewport >= document.documentElement.scrollHeight - 2 && sections.length) {
                    current = sections[sections.length - 1].id;
                }
                setActiveId(current);
                ticking = false;
            });
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        onScroll();
        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, [content]);

    const showToast = (message, iconClass = 'fa-check') => {
        const id = (toastId.current += 1);
        setToasts((items) => [...items, { id, message, iconClass, leaving: false }]);
        window.setTimeout(() => {
            setToasts((items) => items.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
            window.setTimeout(() => setToasts((items) => items.filter((t) => t.id !== id)), 260);
        }, 2600);
    };

    const toggleTheme = () => setTheme((t) => (t === 'light' ? 'dark' : 'light'));

    if (error) {
        return <main className="grid min-h-screen place-items-center p-8 text-center text-mark">Could not load content: {error}</main>;
    }

    if (!content) {
        return (
            <main className="grid min-h-screen place-items-center p-8">
                <span className="font-code text-sm text-dim">
                    Loading<span className="animate-pulse">…</span>
                </span>
            </main>
        );
    }

    const navSections = visible(content.nav && content.nav.links)
        .map((l) => String(l.href || '').replace('#', ''))
        .filter(Boolean);

    return (
        <>
            <a className="skip-link" href="#main">
                Skip to content
            </a>

            <Nav content={content} activeId={activeId} theme={theme} onToggleTheme={toggleTheme} />

            <main id="main">
                <Hero content={content} />
                <About content={content} />
                <Skills content={content} />
                <Projects content={content} />
                <Contact content={content} showToast={showToast} />
            </main>

            <Footer content={content} />

            <button
                type="button"
                className={`to-top${showTop ? ' is-visible' : ''}`}
                aria-label="Back to top"
                title="Back to top"
                onClick={() => {
                    smoothScrollTo(0);
                    if (window.location.hash && window.history && window.history.replaceState) {
                        window.history.replaceState(null, '', window.location.pathname + window.location.search);
                    }
                }}
            >
                <i className="fas fa-arrow-up" aria-hidden="true" />
            </button>

            <div className="pointer-events-none fixed top-[86px] right-5 z-[1200] flex flex-col gap-[0.6rem]" aria-live="polite" aria-atomic="true">
                {toasts.map((t) => (
                    <div key={t.id} className={`toast${t.leaving ? ' is-leaving' : ''}`}>
                        <i className={`fas ${t.iconClass} text-green`} aria-hidden="true" />
                        <span>{t.message}</span>
                    </div>
                ))}
            </div>
        </>
    );
}
