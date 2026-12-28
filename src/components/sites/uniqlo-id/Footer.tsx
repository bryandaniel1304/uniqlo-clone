"use client";

import {
  COPYRIGHT_TEXT,
  FOOTER_CONTACT,
  FOOTER_LINKS,
  FOOTER_SOCIALS,
} from "./types";

type FooterProps = {
  onOpenCookieSettings: () => void;
};

export function Footer({ onOpenCookieSettings }: FooterProps) {
  return (
    <footer className="uq-footer">
      <div className="uq-footer-inner">
        <div className="uq-footer-top">
          <ul className="uq-footer-links">
            {FOOTER_LINKS.map((link) => (
              <li key={link.label}>
                <a href={link.href} target="_self" rel="noreferrer">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="uq-footer-content">
            <div className="uq-footer-contact">
              <p>{FOOTER_CONTACT[0]}</p>
              <p>{FOOTER_CONTACT[1]}</p>
              <div className="uq-footer-gap-s" aria-hidden="true" />
              <p>{FOOTER_CONTACT[2]}</p>
              <p>{FOOTER_CONTACT[3]}</p>
              <div className="uq-footer-gap-s" aria-hidden="true" />
              <p>{FOOTER_CONTACT[4]}</p>
              <div className="uq-footer-gap-m" aria-hidden="true" />
              <button type="button" className="uq-footer-cookie" onClick={onOpenCookieSettings}>
                Pengaturan Cookie
              </button>
            </div>
          </div>
        </div>

        <hr className="uq-footer-rule" />

        <div className="uq-footer-bottom">
          <p className="uq-footer-copy">{COPYRIGHT_TEXT}</p>
          <div className="uq-footer-social">
            {FOOTER_SOCIALS.map((social) => (
              <a
                key={social.name}
                href={social.href}
                aria-label={social.label}
                target="_blank"
                rel="noreferrer"
              >
                <img
                  src={`/sites/uniqlo-id/icons/${social.name}.svg`}
                  alt=""
                  width={40}
                  height={40}
                  loading="eager"
                />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
