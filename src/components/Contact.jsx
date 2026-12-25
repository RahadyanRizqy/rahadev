import { useRef, useState } from 'react';
import { useSectionReveal } from '../anim.js';
import { SectionHeader } from './About.jsx';
import { visible, safeUrl, isExternal, iconClass } from '../lib.jsx';

export default function Contact({ content, showToast }) {
    const contact = content.contact || {};
    const root = useRef(null);
    useSectionReveal(root, [contact]);
    const links = visible(contact.links);
    const cta = contact.cta || {};
    const email = String(contact.email || '').trim();
    const [copied, setCopied] = useState(false);

    const copyEmail = async () => {
        let ok = false;
        if (navigator.clipboard && window.isSecureContext) {
            try {
                await navigator.clipboard.writeText(email);
                ok = true;
            } catch (e) {
                ok = false;
            }
        }
        if (!ok) {
            try {
                const textarea = document.createElement('textarea');
                textarea.value = email;
                textarea.setAttribute('readonly', '');
                textarea.style.position = 'fixed';
                textarea.style.top = '-1000px';
                textarea.style.opacity = '0';
                document.body.appendChild(textarea);
                textarea.select();
                ok = document.execCommand('copy');
                textarea.remove();
            } catch (e) {
                ok = false;
            }
        }
        if (!ok) {
            showToast('Could not copy — please copy it manually', 'fa-circle-exclamation');
            return;
        }
        setCopied(true);
        showToast('Email copied to clipboard');
        window.setTimeout(() => setCopied(false), 2000);
    };

    return (
        <section id="contact" ref={root} className="border-t border-border-soft bg-bg pt-[56px] pb-[clamp(76px,10vw,76px)]">
            <div className="mx-auto max-w-[1120px] px-6">
                <SectionHeader section={contact} />

                <div className="mb-6 grid gap-[1.15rem] md:grid-cols-3">
                    {email ? (
                        <div data-reveal className="contact-item">
                            <div className="contact-icon" aria-hidden="true">
                                <i className="fas fa-envelope" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <h3 className="mb-1 font-code text-[0.72rem] font-medium uppercase tracking-[0.08em] text-dim">Email</h3>
                                <p className="break-all text-[0.86rem] text-fg">
                                    <a href={`mailto:${email}`} className="no-underline transition-colors hover:text-blue">
                                        {email}
                                    </a>
                                </p>
                            </div>
                            <button
                                type="button"
                                className={`copy-button${copied ? ' is-copied' : ''}`}
                                onClick={copyEmail}
                                aria-label={copied ? 'Email copied' : 'Copy email address'}
                                title="Copy email address"
                            >
                                <i className={`fas ${copied ? 'fa-check' : 'fa-copy'}`} aria-hidden="true" />
                            </button>
                        </div>
                    ) : null}

                    {links.map((l, i) => {
                        const url = safeUrl(l.url);
                        return (
                            <a
                                key={`${l.title}-${i}`}
                                data-reveal
                                className="contact-item group"
                                href={url}
                                {...(isExternal(url) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                            >
                                <div className="contact-icon" aria-hidden="true">
                                    <i className={iconClass(l.icon)} />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <h3 className="mb-1 font-code text-[0.72rem] font-medium uppercase tracking-[0.08em] text-dim">{l.title}</h3>
                                    <p className="text-[0.86rem] break-all text-fg">{l.display}</p>
                                </div>
                                <i className="fas fa-arrow-up-right-from-square text-[0.78rem] text-dim transition-transform duration-200 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue" aria-hidden="true" />
                            </a>
                        );
                    })}
                </div>

                <div data-reveal className="contact-cta">
                    <div>
                        <h3 className="mb-[0.4rem] text-[1.25rem] font-bold text-fg">{cta.title}</h3>
                        <p className="max-w-[54ch] text-[0.88rem] leading-[1.75] text-mark">{cta.text}</p>
                    </div>
                    <a href={safeUrl(cta.buttonHref)} className="btn btn-primary">
                        {cta.buttonLabel} <i className="fas fa-paper-plane" aria-hidden="true" />
                    </a>
                </div>
            </div>
        </section>
    );
}

export function Footer({ content }) {
    const footer = content.footer || {};
    return (
        <footer className="border-t border-border-soft bg-bg-alt py-8">
            <div className="mx-auto flex max-w-[1120px] flex-col items-center gap-[0.4rem] px-6 text-center">
                <p className="text-[0.84rem] text-mark">
                    © <span>{new Date().getFullYear()}</span> {footer.owner}
                    {footer.hostedLabel ? (
                        <>
                            {' '}| {footer.hostedText}{' '}
                            <a href={safeUrl(footer.hostedUrl)} target="_blank" rel="noopener noreferrer" className="text-blue underline underline-offset-[3px] transition-colors hover:text-purple">
                                {footer.hostedLabel}
                            </a>
                        </>
                    ) : null}
                </p>
                <p className="font-code text-[0.72rem] text-dim">{footer.subtext}</p>
            </div>
        </footer>
    );
}
