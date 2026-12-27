import pages from '../data/engineering.json';
import type { Language } from '../types';
import { LANGUAGE_PATHS, rememberLanguage } from '../utils/localization';
import { useTheme } from '../hooks/useTheme';
import LanguagePair from './LanguagePair';
import ShardBalance from './ShardBalance';
import Calculator from './Calculator';
import { notes } from './notes';
import '../App.css';
import './EngineeringPage.css';

type Path = keyof typeof pages;
function isTool(path: Path): path is Extract<Path, `tools/${string}`> {
  return path.startsWith('tools/');
}

export default function EngineeringPage({ path, language }: { path: Path; language: Language }) {
  useTheme();
  const home = LANGUAGE_PATHS[language];
  const pl = language === 'pl';
  const other = pl ? 'en' : 'pl';
  const { title, description } = pages[path][language];
  const note = notes[path];
  return (
    <div className="notebook">
      <nav aria-label={pl ? 'Nawigacja' : 'Navigation'}>
        <a href={home}>
          <img src="/brand-mark.svg" width="36" height="36" alt="" />
          Bartosz Litwa
        </a>
        <a
          href={LANGUAGE_PATHS[other] + path + '/'}
          lang={other}
          hrefLang={other}
          onClick={(event) => {
            if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey)
              rememberLanguage(other);
          }}
        >
          {pl ? 'English' : 'Polski'}
        </a>
      </nav>
      <main>
        <h1>{title}</h1>
        <p className="intro">{description}</p>
        {path === 'tools/playwright-shard-balance' ? (
          <ShardBalance language={language} />
        ) : (
          isTool(path) && <Calculator path={path} language={language} />
        )}
        {note[language].map(([heading, text, link]) => (
          <section key={heading}>
            <h2>{heading}</h2>
            <p>
              {text}
              {link && (
                <>
                  {' '}
                  <a href={home + link.path + '/' + (link.fragment ?? '')}>{link.label}</a>
                </>
              )}
            </p>
          </section>
        ))}
        {path === 'work/react-prerendering' && <LanguagePair language={language} />}
        <section>
          <h2>{pl ? 'Źródła' : 'Sources'}</h2>
          <ul>
            {note.sources.map(([label, href]) => (
              <li key={href}>
                <a href={href}>{label}</a>
              </li>
            ))}
          </ul>
        </section>
        <aside>
          <h2>{pl ? 'Zobacz też' : 'Related work'}</h2>
          {note.related.map((related) => (
            <a key={related} href={home + related + '/'}>
              {pages[related][language].title}
            </a>
          ))}
          <a href={home + '#engineering'}>
            {pl ? 'Wszystkie narzędzia i projekty' : 'All tools and project notes'}
          </a>
          <a href={home + '#experience'}>
            {pl ? 'Moje doświadczenie zawodowe' : 'My engineering experience'}
          </a>
        </aside>
      </main>
    </div>
  );
}
