import { Container } from 'react-bootstrap';
import { ArrowDown, Download } from 'react-bootstrap-icons';
import { useLanguage } from '../../hooks/useLanguage';
import productsData from '../../data/products.json';
import type { Product } from '../../types';
import dayLeft from '../../assets/bench/day-left.webp';
import dayLeftSmall from '../../assets/bench/day-left-small.webp';
import dayLeftPhone from '../../assets/bench/day-left-phone.webp';
import dayRight from '../../assets/bench/day-right.webp';
import dayRightSmall from '../../assets/bench/day-right-small.webp';
import dayRightPhone from '../../assets/bench/day-right-phone.webp';
import nightLeft from '../../assets/bench/night-left.webp';
import nightLeftSmall from '../../assets/bench/night-left-small.webp';
import nightLeftPhone from '../../assets/bench/night-left-phone.webp';
import nightRight from '../../assets/bench/night-right.webp';
import nightRightSmall from '../../assets/bench/night-right-small.webp';
import nightRightPhone from '../../assets/bench/night-right-phone.webp';
import './SimpleBanner.css';

const products = productsData as Product[];

// Two parts of one bench. On phones each part is its own shelf, rendered with wider spacing.
// `ids` follow the objects in the picture, so every object has its product right under it.
const SHELVES = [
  {
    side: 'left',
    alt: 'hero.benchLeftAlt',
    ids: ['rentifynow', 'postifynow', 'houseifynow', 'goalifynow'],
    width: 1400,
    sizes: '(max-width: 1180px) 56vw, 638px',
    images: {
      day: [dayLeft, dayLeftSmall, dayLeftPhone],
      night: [nightLeft, nightLeftSmall, nightLeftPhone]
    }
  },
  {
    side: 'right',
    alt: 'hero.benchRightAlt',
    ids: ['deployifynow', 'observeifynow', 'tutorimo'],
    width: 1100,
    sizes: '(max-width: 1180px) 44vw, 502px',
    images: {
      day: [dayRight, dayRightSmall, dayRightPhone],
      night: [nightRight, nightRightSmall, nightRightPhone]
    }
  }
];

const SimpleBanner = () => {
  const { t, language } = useLanguage();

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
        <div className="hero-bench">
          {SHELVES.map(({ side, alt, ids, width, sizes, images }) => (
            <div key={side} className={`hero-shelf hero-shelf-${side}`}>
              <div className="hero-shelf-image">
                {/* Both are lazy so the browser only fetches the one the theme displays. */}
                {Object.entries(images).map(([theme, [large, small, phone]]) => (
                  <picture key={theme} className={`hero-bench-${theme}`}>
                    <source media="(max-width: 767px)" srcSet={phone} />
                    <img
                      src={large}
                      srcSet={`${small} ${width / 2}w, ${large} ${width}w`}
                      sizes={sizes}
                      alt={t(alt)}
                      loading="lazy"
                    />
                  </picture>
                ))}
              </div>
              <ul className="hero-labels">
                {ids.map((id) => {
                  const product = products.find((item) => item.id === id);
                  if (!product?.url) return null;
                  return (
                    <li key={id}>
                      <a
                        href={language === 'pl' && product.plUrl ? product.plUrl : product.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <img src={product.icon} alt="" width="44" height="44" />
                        <span className="hero-label-name">{product.name}</span>
                        <span className="hero-label-address">{new URL(product.url).host}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
};

export default SimpleBanner;
