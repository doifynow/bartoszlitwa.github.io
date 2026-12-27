import { useState } from 'react';
import sample from '../data/shard-times.csv?raw';
import type { Language } from '../types';
import { compareShards, parseTimings } from './schedule';
import './ShardBalance.css';

const changed = sample.trim();
const stable = changed.replace(/,(\d+),\d+$/gm, ',$1,$1');

export default function ShardBalance({ language }: { language: Language }) {
  const pl = language === 'pl';
  const [data, setData] = useState(changed);
  const [count, setCount] = useState(2);
  const parsed = parseTimings(data);
  const result =
    parsed.groups && parsed.groups.length >= count ? compareShards(parsed.groups, count) : null;
  const seconds = new Intl.NumberFormat(pl ? 'pl-PL' : 'en-US', { maximumFractionDigits: 3 });
  const time = (ms: number) => seconds.format(ms / 1000) + ' s';
  const delta = result ? result.timedTime - result.blockTime : 0;
  const example = (value: string) => {
    setData(value);
    setCount(2);
  };
  return (
    <div className="calculator balance">
      <fieldset disabled={import.meta.env.SSR}>
        <legend>{pl ? 'Dane z dwóch przebiegów' : 'Timings from two runs'}</legend>
        <div className="balance-input">
          <div>
            <label htmlFor="timings">
              {pl
                ? 'Grupa, poprzedni czas (ms), nowy czas (ms)'
                : 'Group, previous time (ms), new time (ms)'}
            </label>
            <textarea
              id="timings"
              spellCheck={false}
              autoCapitalize="off"
              rows={7}
              value={data}
              onChange={(e) => setData(e.target.value)}
              aria-invalid={Boolean(parsed.error)}
              aria-describedby={parsed.error ? 'csv-help timing-error' : 'csv-help'}
            />
          </div>
          <div>
            <label htmlFor="shards">{pl ? 'Liczba części' : 'Shards'}</label>
            <select
              id="shards"
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              aria-invalid={!parsed.error && !result}
              aria-describedby={!parsed.error && !result ? 'timing-error' : undefined}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
            <button type="button" onClick={() => example(stable)}>
              {pl ? 'Przykład ze stałymi czasami' : 'Try stable timings'}
            </button>
            <button type="button" onClick={() => example(changed)}>
              {pl ? 'Przywróć zmienione czasy' : 'Restore shifted timings'}
            </button>
          </div>
        </div>
        <div id="csv-help">
          {pl
            ? 'Użyj 2–200 grup i pełnych milisekund (1–99 999 999). Dane pozostają w przeglądarce.'
            : 'Use 2–200 groups and whole milliseconds (1–99,999,999). Inputs stay in this browser.'}
        </div>
      </fieldset>
      <a download href={import.meta.env.DEV ? '/src/data/shard-times.csv' : '/shard-times.csv'}>
        {pl ? 'Pobierz dane syntetyczne (CSV)' : 'Download synthetic timings (CSV)'}
      </a>
      <output aria-live="polite" aria-atomic="true">
        {result ? (
          <>
            <strong>
              {delta === 0
                ? pl
                  ? 'Oba plany kończą się razem'
                  : 'Both plans finish together'
                : pl
                  ? `Podział według czasu jest o ${time(Math.abs(delta))} ${delta < 0 ? 'szybszy' : 'wolniejszy'}`
                  : `Timing-based split is ${time(Math.abs(delta))} ${delta < 0 ? 'faster' : 'slower'}`}
            </strong>
            {pl
              ? `Według liczby grup: ${time(result.blockTime)}. Według czasu: ${time(result.timedTime)}. Łączna praca: ${time(result.total)}. Dolna granica czasu: ${time(result.bound)}.`
              : `By count: ${time(result.blockTime)}. By prior time: ${time(result.timedTime)}. Total work: ${time(result.total)}. Lower bound: ${time(result.bound)}.`}
          </>
        ) : (
          <span id="timing-error">
            {parsed.error === 'count'
              ? pl
                ? 'Wpisz od 2 do 200 grup.'
                : 'Enter 2 to 200 groups.'
              : parsed.error === 'row'
                ? pl
                  ? `Grupa nr ${parsed.row}. Sprawdź unikalny identyfikator i dwie dodatnie liczby całkowite. Format opisano poniżej.`
                  : `Group row ${parsed.row}. Check the unique ID and two positive integers. See the format below.`
                : pl
                  ? 'Zmniejsz liczbę części lub dodaj więcej grup.'
                  : 'Choose fewer shards or add more groups.'}
          </span>
        )}
      </output>
      {result && (
        <>
          <div className="chart-label">
            {pl
              ? 'Plan → symulowany czas. Paski pokazują drugi przebieg.'
              : 'Plan → replay. Bars show the simulated second run.'}
          </div>
          <div className="plans">
            {(
              [
                ['blocks', pl ? 'Według liczby grup' : 'By count'],
                ['timed', pl ? 'Według czasu' : 'By prior time']
              ] as const
            ).map(([key, title]) => (
              <section key={key}>
                <h2>{title}</h2>
                <ol>
                  {result[key].map(({ ids, prior, replay }, i) => (
                    <li key={i}>
                      <div>
                        <b>
                          {pl ? 'Część' : 'Shard'} {i + 1}
                        </b>{' '}
                        <span>
                          Plan {time(prior)} → {time(replay)}
                        </span>
                      </div>
                      <div className="track" aria-hidden="true">
                        <div
                          style={{
                            width:
                              (100 * replay) / Math.max(result.blockTime, result.timedTime) + '%'
                          }}
                        />
                      </div>
                      {ids.join(', ')}
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
        </>
      )}
      <noscript>
        {pl ? 'Włącz JavaScript, aby zmienić dane.' : 'Enable JavaScript to change the example.'}
      </noscript>
    </div>
  );
}
