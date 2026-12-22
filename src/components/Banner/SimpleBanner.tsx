import { Container } from 'react-bootstrap';
import { ArrowDown, Download } from 'react-bootstrap-icons';
import { useLanguage } from '../../hooks/useLanguage';
import productsData from '../../data/products.json';
import type { Product } from '../../types';
import dayLeft from '../../assets/bench/day-left.webp';
import dayLeftSmall from '../../assets/bench/day-left-small.webp';
import dayRight from '../../assets/bench/day-right.webp';
import dayRightSmall from '../../assets/bench/day-right-small.webp';
import nightLeft from '../../assets/bench/night-left.webp';
import nightLeftSmall from '../../assets/bench/night-left-small.webp';
import nightRight from '../../assets/bench/night-right.webp';
import nightRightSmall from '../../assets/bench/night-right-small.webp';
import './SimpleBanner.css';

const products = productsData as Product[];

// Two halves of one bench: side by side on wide screens, stacked as shelves on phones.
// `ids` follow the objects in the picture, so every object has its product right under it.
const SHELVES = [
  {
    side: 'left',
    alt: 'hero.benchLeftAlt',
    ids: ['rentifynow', 'postifynow', 'houseifynow'],
    images: { day: [dayLeft, dayLeftSmall], night: [nightLeft, nightLeftSmall] }
  },
  {
    side: 'right',
    alt: 'hero.benchRightAlt',
    ids: ['goalifynow', 'deployifynow', 'observeifynow'],
    images: { day: [dayRight, dayRightSmall], night: [nightRight, nightRightSmall] }
  }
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
        <div className="hero-bench">
          {SHELVES.map(({ side, alt, ids, images }) => (
            <div key={side} className={`hero-shelf hero-shelf-${side}`}>
              <div className="hero-shelf-image">
                {/* Both are lazy so the browser only fetches the one the theme displays. */}
                {Object.entries(images).map(([theme, [large, small]]) => (
                  <img
                    key={theme}
                    className={`hero-bench-${theme}`}
                    src={large}
                    srcSet={`${small} 640w, ${large} 1200w`}
                    sizes="(max-width: 767px) 122vw, (max-width: 1180px) 50vw, 570px"
                    alt={t(alt)}
                    width="1200"
                    height="573"
                    loading="lazy"
                  />
                ))}
              </div>
              <ul className="hero-labels">
                {ids.map((id) => {
                  const product = products.find((item) => item.id === id);
                  if (!product?.url) return null;
                  return (
                    <li key={id}>
                      <a href={product.url} target="_blank" rel="noopener noreferrer">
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
