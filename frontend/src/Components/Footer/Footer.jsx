import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './Footer.css';

const SOCIAL_LINKS = [
  { label: 'FB', icon: 'f', href: '#' },
  { label: 'IG', icon: 'â—ˆ', href: '#' },
  { label: 'TW', icon: 'ð•', href: '#' },
];

const CONTACT_ITEMS = [
  { icon: 'ðŸ“', text: '123 Travel Street, London EC1A 1BB' },
  { icon: 'â˜Ž', text: '+44 800 123 456' },
  { icon: 'âœ‰', text: 'support@reacttravel.com' },
];

function PlaneIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="white" aria-hidden="true">
      <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
    </svg>
  );
}

function FooterLinkColumn({ title, links, onClick }) {
  return (
    <div>
      <div className="footer-heading">{title}</div>
      {links.map((label) => (
        <button key={label} className="footer-nav-link" onClick={onClick}>
          {label}
        </button>
      ))}
    </div>
  );
}

export default function Footer() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const year = new Date().getFullYear();
  const DESTINATION_LINKS = [
    t('footer.destLinks.europe'),
    t('footer.destLinks.asiaPacific'),
    t('footer.destLinks.africa'),
    t('footer.destLinks.maldives'),
    t('footer.destLinks.cityBreaks'),
    t('footer.destLinks.allInclusive'),
  ];
  const SERVICE_LINKS = [
    t('footer.serviceLinks.holidayPackages'),
    t('footer.serviceLinks.cityBreaks'),
    t('footer.serviceLinks.luxuryTravel'),
    t('footer.serviceLinks.groupTravel'),
    t('footer.serviceLinks.businessTravel'),
    t('footer.serviceLinks.visaAssistance'),
  ];
  const LEGAL_LINKS = [
    t('footer.legalLinks.privacy'),
    t('footer.legalLinks.terms'),
    t('footer.legalLinks.cookies'),
  ];

  return (
    <footer className="site-footer">
      <div className="site-footer__top">
        <div>
          <div className="site-footer__brand">
            <div className="site-footer__brand-icon">
              <PlaneIcon />
            </div>
            <span className="site-footer__brand-name">
              React<span>Travel</span>
            </span>
          </div>

          <p className="site-footer__description">
            {t('footer.description')}
          </p>

          <div className="site-footer__socials" aria-label="Social links">
            {SOCIAL_LINKS.map((social) => (
              <a key={social.label} className="site-footer__social-link" href={social.href} aria-label={social.label}>
                {social.icon}
              </a>
            ))}
          </div>
        </div>

        <FooterLinkColumn
          title={t('footer.destinations')}
          links={DESTINATION_LINKS}
          onClick={() => navigate('/destinations')}
        />

        <FooterLinkColumn
          title={t('footer.services')}
          links={SERVICE_LINKS}
          onClick={() => navigate('/holidays')}
        />

        <div>
          <div className="footer-heading">{t('footer.contact')}</div>
          {CONTACT_ITEMS.map((item) => (
            <div key={item.text} className="site-footer__contact-item">
              <span>{item.icon}</span>
              {item.text}
            </div>
          ))}

          <div className="site-footer__protection">
            <div className="site-footer__protection-title">{t('footer.atolTitle')}</div>
            <div className="site-footer__protection-copy">
              {t('footer.atolCopy')}
            </div>
          </div>
        </div>
      </div>

      <div className="site-footer__bottom">
        <div className="site-footer__copyright">
          © {year} ReactTravel Ltd. {t('footer.rights')}
        </div>

        <div className="site-footer__legal">
          {LEGAL_LINKS.map((label) => (
            <span key={label} className="site-footer__legal-link">
              {label}
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
}
