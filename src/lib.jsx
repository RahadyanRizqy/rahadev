export const visible = (items) => (Array.isArray(items) ? items.filter((item) => !(item && item.hidden === true)) : []);

export const safeUrl = (value) => {
    const url = String(value == null ? '' : value).trim();
    if (!url) return '#';
    if (/^(https?:|mailto:|tel:)/i.test(url)) return url;
    if (/^[a-z][a-z0-9+.-]*:/i.test(url)) return '#';
    return url;
};

export const isExternal = (url) => /^https?:/i.test(url);

const ASSET_BASE = String(
    (typeof window !== 'undefined' && window.__ASSET_BASE_URL__) || import.meta.env.VITE_ASSET_BASE_URL || ''
).trim().replace(/\/+$/, '');

/**
 * Resolves an image/asset path. Absolute URLs (Cloudinary, GitHub raw, etc.) are
 * used as-is; relative paths (e.g. `assets/...`) are prefixed with the optional
 * remote asset base (VITE_ASSET_BASE_URL) when configured.
 */
export const assetUrl = (value) => {
    const url = String(value == null ? '' : value).trim();
    if (!url) return '';
    if (/^(https?:|data:|blob:)/i.test(url)) return url;
    if (/^[a-z][a-z0-9+.-]*:/i.test(url)) return '';
    if (!ASSET_BASE) return url;
    return `${ASSET_BASE}/${url.replace(/^\/+/, '')}`;
};

export const iconClass = (value) => String(value || '').replace(/[^a-z0-9 _-]/gi, '').trim();

/** Animations are always enabled; the visitor's reduced-motion preference is intentionally ignored. */
export const prefersReducedMotion = () => false;

/** Renders `code` and [label](url) from a description string as React nodes. */
export const richText = (value) => {
    const source = String(value == null ? '' : value);
    const pattern = /`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g;
    const out = [];
    let last = 0;
    let key = 0;
    let match;
    while ((match = pattern.exec(source))) {
        if (match.index > last) out.push(source.slice(last, match.index));
        if (match[1] !== undefined) {
            out.push(<code key={key++} className="rounded-[5px] bg-bg-surface px-[0.35rem] py-[0.1rem] text-[0.85em] text-cyan">{match[1]}</code>);
        } else {
            const url = safeUrl(match[3]);
            out.push(
                <a key={key++} href={url} className="inline-link" {...(isExternal(url) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                    {match[2]}
                </a>
            );
        }
        last = pattern.lastIndex;
    }
    if (last < source.length) out.push(source.slice(last));
    return out;
};

export const absoluteUrl = (value, base) => {
    const url = String(value == null ? '' : value).trim();
    if (!url) return '';
    if (/^https?:\/\//i.test(url)) return url;
    if (!base) return url;
    try {
        return new URL(url.replace(/^\/+/, ''), `${base.replace(/\/$/, '')}/`).href;
    } catch (e) {
        return url;
    }
};
