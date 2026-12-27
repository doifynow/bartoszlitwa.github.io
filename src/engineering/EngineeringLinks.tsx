import pages from '../data/engineering.json';
import { useLanguage } from '../hooks/useLanguage';
import { LANGUAGE_PATHS } from '../utils/localization';
import './EngineeringLinks.css';

export default function EngineeringLinks() {
  const { language } = useLanguage();
  const polish = language === 'pl';
  return (
    <section id="engineering" className="container engineering" aria-labelledby="engineering-title">
      <h2 id="engineering-title">
        {polish ? 'Narzędzia i projekty' : 'Developer tools and project notes'}
      </h2>
      <div>
        {['tools', 'work'].map((group) => (
          <div key={group}>
            <h3>
              {group === 'tools'
                ? polish
                  ? 'Bezpłatne kalkulatory'
                  : 'Free calculators'
                : polish
                  ? 'Z mojej praktyki'
                  : 'From my work'}
            </h3>
            {Object.entries(pages)
              .filter(([path]) => path.startsWith(group + '/'))
              .map(([path, page]) => (
                <a key={path} href={LANGUAGE_PATHS[language] + path + '/'}>
                  {page[language].title}
                </a>
              ))}
          </div>
        ))}
      </div>
    </section>
  );
}
