import React from 'react';
import { Col, Container, Row } from 'react-bootstrap';
import { Github, Linkedin } from 'react-bootstrap-icons';
import { useLanguage } from '../../hooks/useLanguage';
import { LANGUAGE_PATHS } from '../../utils/localization';
import './Footer.css';

const Footer = () => {
  const { language, setLanguage, t } = useLanguage();
  const otherLanguage = language === 'en' ? 'pl' : 'en';
  const hireMeUrl = 'https://www.linkedin.com/in/bartoszlitwa/';

  const sectionLinks = [
    { name: t('footer.company'), url: '#ecosystem' },
    { name: t('footer.experience'), url: '#experience' },
    { name: t('certifications.title'), url: '#certifications' }
  ];

  return (
    <footer className="footer" role="contentinfo">
      <Container>
        <Row className="footer-top-row">
          <Col md={4} className="footer-brand-col">
            <img
              src="/brand-mark.svg"
              alt={t('footer.aria.logoAlt')}
              loading="lazy"
              width="44"
              height="44"
            />
            <p className="footer-tagline">{t('footer.tagline')}</p>
          </Col>
          <Col md={4} className="footer-ecosystem-col">
            <h2 className="footer-section-title">{t('footer.ecosystemTitle')}</h2>
            <nav className="footer-ecosystem-links" aria-label={t('footer.aria.ecosystem')}>
              {sectionLinks.map((link) => (
                <a key={link.name} href={link.url} className="footer-eco-link">
                  {link.name}
                </a>
              ))}
            </nav>
          </Col>
          <Col md={4} className="footer-connect-col">
            <h2 className="footer-section-title">{t('footer.connectTitle')}</h2>
            <div className="navbar-text">
              <div className="social-icon" role="group" aria-label={t('footer.aria.social')}>
                <a
                  href="https://www.linkedin.com/in/bartoszlitwa/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t('footer.aria.linkedin')}
                >
                  <Linkedin size={24} aria-hidden="true" />
                </a>
                <a
                  href="https://github.com/BartoszLitwa"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t('footer.aria.github')}
                >
                  <Github size={24} aria-hidden="true" />
                </a>
              </div>
              <a
                href={hireMeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-cta"
                aria-label={t('footer.aria.connectCta')}
              >
                {t('footer.connect')}
              </a>
            </div>
          </Col>
        </Row>
        <Row>
          <Col>
            <div className="footer-bottom">
              <p>
                &copy; {new Date().getFullYear()} {t('footer.rights')}
              </p>
              <p className="footer-bottom-links">
                <a href="#ecosystem">DoifyNow</a>
                <span className="footer-sep">·</span>
                <a href="mailto:bartosz.litwa@proton.me">bartosz.litwa@proton.me</a>
                <span className="footer-sep">·</span>
                {/* A real link, so crawlers can reach the other language's page. */}
                <a
                  href={LANGUAGE_PATHS[otherLanguage]}
                  hrefLang={otherLanguage}
                  lang={otherLanguage}
                  onClick={(event) => {
                    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
                    event.preventDefault();
                    setLanguage(otherLanguage);
                  }}
                >
                  {otherLanguage === 'pl' ? 'Polski' : 'English'}
                </a>
              </p>
            </div>
          </Col>
        </Row>
      </Container>
    </footer>
  );
};

export default Footer;
