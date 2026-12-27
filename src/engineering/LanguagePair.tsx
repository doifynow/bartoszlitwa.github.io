import type { Language } from '../types';
import { LANGUAGE_PATHS } from '../utils/localization';

const enPath = LANGUAGE_PATHS.en + 'work/react-prerendering/';
const plPath = LANGUAGE_PATHS.pl + 'work/react-prerendering/';
const enURL = 'https://litwa.dev' + enPath;
const plURL = 'https://litwa.dev' + plPath;

export default function LanguagePair({ language }: { language: Language }) {
  const pl = language === 'pl';
  const examples = [
    {
      question: pl
        ? 'W PL brakuje hreflang="en". Czy wystarczy x-default?'
        : 'PL omits hreflang="en". Is x-default enough?',
      answer: pl
        ? 'Nie. Dodaj w PL link zwrotny do EN. Bez niego Google może pominąć tę parę.'
        : 'No. Restore the return link to EN in the Polish response. Google may ignore the pair without it.',
      tag: `<link rel="alternate" hreflang="en" href="${enURL}">`
    },
    {
      question: pl
        ? 'Link do tłumaczenia w EN prowadzi do /pl/. Czy kod 200 wystarczy?'
        : 'EN links to /pl/ for Polish. Is a 200 response enough?',
      answer: pl
        ? 'Nie. To strona główna. W EN podaj pełny adres polskiej wersji artykułu.'
        : 'No. That is the homepage. In EN, keep the full path to the translated article.',
      tag: `<link rel="alternate" hreflang="pl" href="${plURL}">`
    },
    {
      question: pl
        ? 'W PL canonical wskazuje EN. Co zmienić?'
        : 'PL declares EN as canonical. Which link needs fixing?',
      answer: pl
        ? 'Wskaż polski artykuł jako kanoniczny dla PL. Pozostaw oba linki językowe bez zmian.'
        : 'Use the Polish article as its own canonical. Keep both language alternates unchanged.',
      tag: `<link rel="canonical" href="${plURL}">`
    }
  ];
  return (
    <section id="hreflang" aria-labelledby="pair-title">
      <h2 id="pair-title">
        {pl ? 'Jak sprawdzić canonical i hreflang?' : 'How do I check canonical and hreflang?'}
      </h2>
      <p>
        {pl
          ? 'Otwórz oba adresy i wybierz „Wyświetl źródło strony”. W sekcji <head> porównaj pełne adresy href w linkach rel="canonical" i rel="alternate" z tabelą. Przełącznik języka może działać nawet przy błędnych linkach.'
          : 'Open both URLs and choose View page source. In <head>, compare the full href values of rel="canonical" and rel="alternate" with the table. The language switch can work even with incorrect tags.'}
      </p>
      <div className="pair-reference">
        <p>
          <strong>EN</strong>{' '}
          <a href={enPath} hrefLang="en">
            {enURL}
          </a>
        </p>
        <p>
          <strong>PL</strong>{' '}
          <a href={plPath} hrefLang="pl">
            {plURL}
          </a>
        </p>
        <table>
          <caption>
            {pl
              ? 'Oczekiwane adresy w źródle każdej strony'
              : 'Expected destinations in each page source'}
          </caption>
          <thead>
            <tr>
              <th scope="col">Link</th>
              <th scope="col">{pl ? 'Źródło EN' : 'EN source'}</th>
              <th scope="col">{pl ? 'Źródło PL' : 'PL source'}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">canonical</th>
              <td>EN</td>
              <td>PL</td>
            </tr>
            <tr>
              <th scope="row">hreflang="en"</th>
              <td>EN</td>
              <td>EN</td>
            </tr>
            <tr>
              <th scope="row">hreflang="pl"</th>
              <td>PL</td>
              <td>PL</td>
            </tr>
            <tr>
              <th scope="row">hreflang="x-default"</th>
              <td>EN</td>
              <td>EN</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        {pl
          ? 'Każda wersja wymienia siebie i tłumaczenie. Opcjonalny x-default wskazuje tu wersję angielską dla pozostałych języków i regionów. Na innej stronie może prowadzić do wyboru języka.'
          : 'Each page lists itself and its translation. The optional x-default points to English here for unmatched languages and regions. Another site could use a language selector.'}
      </p>
      <h3>
        {pl ? 'Ćwiczenie z trzema fikcyjnymi błędami' : 'Practice with three simulated errors'}
      </h3>
      {examples.map(({ question, answer, tag }) => (
        <details key={tag}>
          <summary>{question}</summary>
          <p>{answer}</p>
          <code>{tag}</code>
        </details>
      ))}
      <p className="example">
        {pl
          ? 'Powtórz kontrolę dla innej pary, podmieniając oba adresy. Porównanie pokazuje deklaracje witryny. Nie potwierdza indeksacji ani wyboru adresu przez Google.'
          : 'Repeat with another pair by substituting both URLs. This checks what the site declares. It cannot confirm indexing or which canonical Google chose.'}
      </p>
    </section>
  );
}
