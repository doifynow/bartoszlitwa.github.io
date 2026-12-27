import { useState } from 'react';
import { calculators, type ToolPath } from './calculators';
import { sumPages } from './queryCharges';
import type { ReservePlan } from './reserve';
import type { Language } from '../types';

function Worksheet({ plan, pl }: { plan: ReservePlan; pl: boolean }) {
  const format = new Intl.NumberFormat(pl ? 'pl-PL' : 'en-US');
  return (
    <div className="worksheet">
      <table>
        <caption>{pl ? 'Po awarii jednego węzła (GiB)' : 'After one node fails (GiB)'}</caption>
        <thead>
          <tr>
            <th scope="col">{pl ? 'Wariant' : 'Scenario'}</th>
            <th scope="col">{pl ? 'Rezerwa na węzeł' : 'Reserve per node'}</th>
            <th scope="col">{pl ? 'Dla gości łącznie' : 'Total for guests'}</th>
            <th scope="col">{pl ? 'Bilans' : 'Balance'}</th>
          </tr>
        </thead>
        <tbody>
          {plan.rows.map((row) => (
            <tr key={row.label}>
              <th scope="row">{row.label}</th>
              <td>{format.format(row.reserve)}</td>
              <td>{format.format(row.capacity)}</td>
              <td>{format.format(row.balance)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <a
        download="proxmox-ram.csv"
        href={'data:text/csv;charset=utf-8,' + encodeURIComponent('\uFEFF' + plan.csv)}
      >
        {pl ? 'Pobierz arkusz z wynikami (CSV)' : 'Download planning worksheet (CSV)'}
      </a>
    </div>
  );
}

export default function Calculator({ path, language }: { path: ToolPath; language: Language }) {
  const pl = language === 'pl';
  const tool = calculators(language)[path];
  const defaults = tool.fields.map(({ example }) => String(example).replace('.', pl ? ',' : '.'));
  const [inputs, setInputs] = useState(defaults);
  const [pages, setPages] = useState(tool.queryPages ?? []);
  const charges = pages.map((text, i) => sumPages(text, i === 1, pl));
  const values = inputs.map((value) => Number(value.trim().replace(',', '.')));
  const errors = tool.fields.map(({ integer, min, max }, index) => {
    const pattern = integer ? /^\d+$/ : /^\d+(?:[.,]\d{1,2})?$/;
    if (pattern.test(inputs[index].trim()) && values[index] >= min && values[index] <= max)
      return '';
    const range = [min, max].map((v) => String(v).replace('.', pl ? ',' : '.')).join('–');
    return pl
      ? `Wpisz ${integer ? 'liczbę całkowitą' : 'liczbę z maks. 2 miejscami po przecinku'} z zakresu ${range}.`
      : `Enter ${integer ? 'a whole number' : 'a number with up to 2 decimal places'} in the range ${range}.`;
  });
  const result =
    errors.some(Boolean) || charges.some((charge) => charge.error)
      ? null
      : tool.result(
          values,
          charges.map(({ hundredths }) => hundredths)
        );
  if (result && 'error' in result) errors[result.index] = result.error;
  return (
    <>
      <div className="calculator">
        <fieldset disabled={import.meta.env.SSR}>
          <legend>
            {pages.length ? (pl ? 'Obciążenie' : 'Workload') : pl ? 'Dane do obliczeń' : 'Inputs'}
          </legend>
          <div className={pages.length ? 'variables workload' : 'variables'}>
            {tool.fields.map(({ label, integer }, index) => (
              <div key={label}>
                <label htmlFor={`value-${index}`}>{label}</label>
                <input
                  id={`value-${index}`}
                  inputMode={integer ? 'numeric' : 'decimal'}
                  value={inputs[index]}
                  maxLength={24}
                  aria-invalid={Boolean(errors[index])}
                  aria-describedby={errors[index] ? `error-${index}` : undefined}
                  onChange={(event) =>
                    setInputs(inputs.map((old, i) => (i === index ? event.target.value : old)))
                  }
                />
                {errors[index] && (
                  <span className="problem" id={`error-${index}`}>
                    {errors[index]}
                  </span>
                )}
              </div>
            ))}
          </div>
          {pages.length > 0 && (
            <>
              <p id="page-help">
                {pl
                  ? 'Wpisz sumę RU albo koszty kolejnych stron jednego wykonania, każdy w osobnym wierszu. Uwzględnij puste strony. Limit na zapytanie wynosi 1000 stron i 1 000 000 RU. Użyj przecinka lub kropki i maks. 2 miejsc po przecinku. Przy większej precyzji zsumuj wartości przed zaokrągleniem i wpisz samą sumę. Dane zostają w przeglądarce.'
                  : 'Enter a total or one RU charge per line for all pages of one execution. Include empty pages. Each query supports up to 1,000 pages and 1,000,000 RU. Use a decimal point or comma and up to 2 decimal places. For longer decimals, sum first and enter only the rounded total. Inputs stay in this browser.'}
              </p>
              <div className="variables query-pages">
                {pages.map((text, i) => {
                  const error = charges[i].error;
                  return (
                    <div key={i}>
                      <label htmlFor={`query-${i}`}>
                        {pl ? 'Zapytanie' : 'Query'}{' '}
                        {i === 0 ? 'A (RU)' : pl ? 'B (RU, opcjonalnie)' : 'B (RU, optional)'}
                      </label>
                      <textarea
                        id={`query-${i}`}
                        rows={3}
                        spellCheck={false}
                        value={text}
                        aria-invalid={Boolean(error)}
                        aria-describedby={error ? `page-help page-error-${i}` : 'page-help'}
                        onChange={(event) =>
                          setPages(pages.map((old, j) => (i === j ? event.target.value : old)))
                        }
                      />
                      {error && (
                        <span className="problem" id={`page-error-${i}`}>
                          {error}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
          <button
            type="button"
            onClick={() => {
              setInputs(defaults);
              setPages(tool.queryPages ?? []);
            }}
          >
            {pl ? 'Przywróć przykład' : 'Restore example'}
          </button>
        </fieldset>
        <output aria-live="polite" aria-atomic="true">
          {result && 'headline' in result ? (
            <>
              <strong>{result.headline}</strong>
              {result.detail} {result.plan?.summary}
            </>
          ) : pl ? (
            'Popraw zaznaczone pola.'
          ) : (
            'Correct the highlighted fields.'
          )}
        </output>
        {result && 'plan' in result && result.plan && <Worksheet plan={result.plan} pl={pl} />}
        <noscript>
          {pl ? 'Włącz JavaScript, aby zmienić dane.' : 'Enable JavaScript to change the example.'}
        </noscript>
      </div>
      <p className="example">
        <b>{pl ? 'Przykład. ' : 'Example. '}</b>
        {tool.example}
      </p>
    </>
  );
}
