import type pages from '../data/engineering.json';
import type { Language } from '../types';

export type ToolPath = Exclude<
  Extract<keyof typeof pages, `tools/${string}`>,
  'tools/playwright-shard-balance'
>;

interface Field {
  label: string;
  example: number;
  min: number;
  max: number;
  integer: boolean;
}

function field(label: string, example: number, min: number, max: number, integer = false): Field {
  return { label, example, min, max, integer };
}

interface Calculator {
  fields: Field[];
  example: string;
  result: (
    values: number[]
  ) => { headline: string; detail: string } | { error: string; index: number };
}

export function calculators(language: Language): Record<ToolPath, Calculator> {
  const pl = language === 'pl';
  const format = new Intl.NumberFormat(pl ? 'pl-PL' : 'en-US', { maximumFractionDigits: 2 });
  const n = (value: number) => format.format(value);
  return {
    'tools/proxmox-ram': {
      fields: [
        field(pl ? 'Liczba węzłów' : 'Nodes', 3, 2, 1000, true),
        field(pl ? 'RAM na węzeł (GiB)' : 'RAM per node (GiB)', 64, 1, 100000),
        field(pl ? 'Rezerwa na hosta (GiB)' : 'Host reserve per node (GiB)', 8, 0, 100000),
        field(pl ? 'Łączny RAM gości (GiB)' : 'Total guest RAM (GiB)', 96, 0, 100000000)
      ],
      example: pl
        ? 'Po awarii zostają 2 węzły po 56 GiB dla gości. Z 112 GiB po przydzieleniu 96 GiB zostaje 16 GiB.'
        : 'After one failure, two nodes each offer 56 GiB for guests. Allocating 96 GiB of the remaining 112 GiB leaves 16 GiB.',
      result: ([nodes, ram, reserve, guests]) => {
        if (reserve >= ram)
          return {
            error: pl
              ? 'Rezerwa musi być mniejsza niż RAM węzła.'
              : 'Reserve must be less than RAM per node.',
            index: 2
          };
        // Use hundredths to preserve the sign at the capacity boundary.
        const perNode = Math.round(ram * 100) - Math.round(reserve * 100);
        const capacity = (nodes - 1) * perNode;
        const diff = capacity - Math.round(guests * 100);
        return {
          headline:
            n(Math.abs(diff) / 100) +
            ' GiB ' +
            (diff < 0 ? (pl ? 'niedoboru' : 'short') : pl ? 'zapasu' : 'spare'),
          detail: pl
            ? `Przed awarią ${n((nodes * perNode) / 100)} GiB dla gości. Po awarii ${n(capacity / 100)} GiB, po ${n(perNode / 100)} GiB na węzeł.`
            : `${n((nodes * perNode) / 100)} GiB available to guests before failure. ${n(capacity / 100)} GiB after, with ${n(perNode / 100)} GiB per node.`
        };
      }
    },
    'tools/cosmos-db-ru': {
      fields: [
        field(pl ? 'Odczyty punktowe na sekundę' : 'Point reads per second', 200, 0, 1000000, true),
        field(pl ? 'RU na odczyt' : 'RU per point read', 1, 0.01, 1000000),
        field(pl ? 'Zapytania na sekundę' : 'Queries per second', 30, 0, 1000000, true),
        field(pl ? 'RU na całe zapytanie' : 'RU per complete query', 12.5, 0.01, 1000000)
      ],
      example: pl
        ? '200 odczytów po 1 RU i 30 zapytań po 12,5 RU w tej samej sekundzie zużywa 575 RU. Same zapytania zużywają 375 RU.'
        : '200 reads at 1 RU and 30 queries at 12.5 RU in the same second use 575 RU. Queries alone account for 375 RU.',
      result: ([reads, readCharge, queries, queryCharge]) => {
        const a = reads * readCharge,
          b = queries * queryCharge;
        return {
          headline: n(a + b) + ' RU/s',
          detail: pl
            ? `Odczyty punktowe zużywają ${n(a)} RU/s, a zapytania ${n(b)} RU/s.`
            : `Point reads use ${n(a)} RU/s and queries use ${n(b)} RU/s.`
        };
      }
    },
    'tools/playwright-shards': {
      fields: [
        field(
          pl ? 'Czas testów bez podziału (min)' : 'Unsharded test time (min)',
          36,
          0.01,
          100000
        ),
        field(pl ? 'Przygotowanie zadania (min)' : 'Setup per job (min)', 2, 0, 10000),
        field(pl ? 'Liczba części (shards)' : 'Shards', 4, 1, 10000, true),
        field(pl ? 'Dostępne maszyny CI' : 'Concurrent runners', 3, 1, 10000, true)
      ],
      example: pl
        ? 'Cztery części po 9 minut testów i 2 minuty przygotowania zajmują 44 minuty pracy maszyn. Na trzech maszynach ostatnia część czeka 11 minut. Wynik otrzymasz po 22 minutach.'
        : 'Four shards take 9 minutes of tests and 2 minutes of setup each, or 44 runner minutes. On three runners, the last shard waits 11 minutes. Results arrive after 22 minutes.',
      result: ([tests, setup, shards, runners]) => {
        const waves = Math.ceil(shards / runners);
        const elapsed = waves * (tests / shards + setup);
        const time = elapsed < 0.01 ? (pl ? '< 0,01' : '< 0.01') : n(elapsed);
        return {
          headline: time + (pl ? ' min do wyniku' : ' min to finish'),
          detail: pl
            ? `Liczba tur: ${waves}. Łącznie ${n(tests + shards * setup)} min pracy maszyn. Bez podziału ${n(tests + setup)} min.`
            : `${waves} ${waves === 1 ? 'wave' : 'waves'} using ${n(tests + shards * setup)} runner minutes. One job takes ${n(tests + setup)} min.`
        };
      }
    }
  };
}
