import { reservePlan, type ReservePlan } from './reserve';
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
  ) => { headline: string; detail: string; plan?: ReservePlan } | { error: string; index: number };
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
        ? 'Trzy węzły po 64 GiB i 96 GiB dla gości. Jeśli na każdym węźle zostawisz 4 GiB na system i usługi oraz 4 GiB na obsługę dysków, po awarii zostanie 2 × (64 − 8) = 112 GiB. Przy rezerwie 16 GiB zniknie cały zapas. Przy 16,01 GiB zabraknie 0,02 GiB.'
        : 'Suppose three 64 GiB nodes share a 96 GiB guest budget. Each host uses 4 GiB for the OS and services and 4 GiB for storage. After one failure that leaves 2 × (64 − 8) = 112 GiB. A 16 GiB reserve uses up the spare capacity. At 16.01 GiB the cluster falls 0.02 GiB short.',
      result: ([nodes, ram, reserve, guests]) => {
        if (reserve >= ram)
          return {
            error: pl
              ? 'Rezerwa musi być mniejsza niż RAM węzła.'
              : 'Reserve must be less than RAM per node.',
            index: 2
          };
        const plan = reservePlan(nodes, ram, reserve, guests, pl);
        const { perNode, capacity, balance } = plan.rows[0];
        return {
          plan,
          headline:
            n(Math.abs(balance)) +
            ' GiB ' +
            (balance < 0 ? (pl ? 'niedoboru' : 'short') : pl ? 'zapasu' : 'spare'),
          detail: pl
            ? `Przed awarią ${n(nodes * perNode)} GiB dla gości. Po awarii ${n(capacity)} GiB, po ${n(perNode)} GiB na węzeł.`
            : `${n(nodes * perNode)} GiB available to guests before failure. ${n(capacity)} GiB after, with ${n(perNode)} GiB per node.`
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
