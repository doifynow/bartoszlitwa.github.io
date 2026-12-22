import { Container } from 'react-bootstrap';
import { ArrowDown, Download } from 'react-bootstrap-icons';
import { useLanguage } from '../../hooks/useLanguage';
import benchDay from '../../assets/bench/bench-day.webp';
import benchDaySmall from '../../assets/bench/bench-day-small.webp';
import benchNight from '../../assets/bench/bench-night.webp';
import benchNightSmall from '../../assets/bench/bench-night-small.webp';
import './SimpleBanner.css';

const BENCH_IMAGES = [
  { theme: 'day', large: benchDay, small: benchDaySmall },
  { theme: 'night', large: benchNight, small: benchNightSmall }
];

const SimpleBanner = () => {
  const { t } = useLanguage();

  return (
    <section className="simple-banner" id="home" aria-labelledby="hero-heading">
      <Container>
        <div className="hero-content">
          <div>
            <p className="hero-intro">{t('hero.badge')}</p>
            <h1 className="hero-name" id="hero-heading">
              {t('hero.greeting')}
              <br />
              Bartosz Litwa
            </h1>
          </div>
          <div>
            <p className="hero-title">{t('hero.role')}</p>
            <p className="hero-description">{t('hero.description')}</p>
            <div className="hero-actions">
              <a className="btn-modern btn-primary" href="#ecosystem">
                <span>{t('hero.cta.viewCompany')}</span>
                <ArrowDown size={18} aria-hidden="true" />
              </a>
              <a className="btn-modern btn-outline" href="/Bartosz_Litwa_CV.pdf" download>
                <Download size={18} aria-hidden="true" />
                <span>{t('hero.cta.downloadCv')}</span>
              </a>
            </div>
          </div>
        </div>
        <figure className="hero-bench">
          {/* Both are lazy so the browser only fetches the one the theme displays. */}
          {BENCH_IMAGES.map(({ theme, large, small }) => (
            <img
              key={theme}
              className={`hero-bench-${theme}`}
              src={large}
              srcSet={`${small} 900w, ${large} 2000w`}
              sizes="(max-width: 1180px) calc(100vw - 2.5rem), 1140px"
              alt={t('hero.benchAlt')}
              width="2000"
              height="933"
              loading="lazy"
            />
          ))}
          <figcaption>{t('hero.benchCaption')}</figcaption>
        </figure>
      </Container>
    </section>
  );
};

export default SimpleBanner;
