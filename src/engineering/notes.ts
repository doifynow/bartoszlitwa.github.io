import type pages from '../data/engineering.json';

type Path = keyof typeof pages;
type Section = [string, string, { path: Path; label: string; fragment?: string }?];
interface Note {
  en: Section[];
  pl: Section[];
  sources: [string, string][];
  related: Path[];
}

export const notes: Record<Path, Note> = {
  'tools/proxmox-ram': {
    en: [
      [
        'How much RAM survives a node failure?',
        'Subtract the memory reserved for the host and storage from each node, then multiply by the number of surviving nodes. Enter the full memory budget for all guests, including those that need to restart. This model assumes equal nodes and no memory overcommit.'
      ],
      [
        'How do I set the reserve?',
        'Budget for the host OS, Proxmox services and storage overhead such as ZFS or Ceph. Replace the sample figures with measurements under load. To find the limit, divide guest RAM by the surviving node count, round up to 0.01 GiB and subtract from one node’s RAM. For 100 GiB across three surviving 64 GiB nodes, that gives 64 − 33.34 = 30.66 GiB. Rounding the reserve up to 30.67 GiB would leave only 99.99 GiB for guests.'
      ],
      [
        'Can the guests actually restart?',
        'Check the biggest guest against one node first. Three 32 GiB guests need 96 GiB in total, yet they cannot fit on two 56 GiB nodes. Each node can take only one. Check placement rules, quorum, CPU and access to storage separately.'
      ],
      [
        'What can I monitor?',
        'I build ObserveifyNow. Its browser version reads published Uptime Kuma status pages. The Proxmox and Beszel integrations require the native app, currently in testing. This calculator uses only the numbers you enter.'
      ]
    ],
    pl: [
      [
        'Ile RAM zostaje po awarii węzła?',
        'Od pamięci każdego węzła odejmij rezerwę na system hosta i obsługę dysków. Pomnóż wynik przez liczbę sprawnych węzłów. Wpisz sumę przydziałów wszystkich gości, także tych wymagających restartu. Model zakłada jednakowe węzły i brak nadprzydziału pamięci.'
      ],
      [
        'Jak wyznaczyć rezerwę?',
        'Uwzględnij system hosta, usługi Proxmox i pamięć potrzebną np. na ZFS lub Ceph. Zastąp przykładowe liczby pomiarami pod obciążeniem. Aby wyznaczyć limit, podziel RAM gości przez liczbę sprawnych węzłów, zaokrąglij w górę do 0,01 GiB i odejmij wynik od pamięci jednego węzła. Dla 100 GiB na trzech sprawnych węzłach po 64 GiB limit to 64 − 33,34 = 30,66 GiB. Przy rezerwie 30,67 GiB gościom zostałoby tylko 99,99 GiB.'
      ],
      [
        'Czy uda się uruchomić wszystkich gości?',
        'Najpierw porównaj największą maszynę z limitem jednego węzła. Trzy maszyny po 32 GiB potrzebują łącznie 96 GiB, ale nie zmieszczą się na dwóch węzłach po 56 GiB. Każdy pomieści tylko jedną. Osobno sprawdź reguły rozmieszczenia, kworum, CPU i dostęp do dysków.'
      ],
      [
        'Co mogę monitorować?',
        'Tworzę ObserveifyNow. W przeglądarce aplikacja odczytuje opublikowane strony statusu Uptime Kuma. Integracje z Proxmox i Beszel wymagają aplikacji natywnej, która jest w fazie testów. Kalkulator korzysta tylko z wpisanych liczb.'
      ]
    ],
    sources: [
      [
        'Proxmox VE · Hardware requirements',
        'https://www.proxmox.com/en/products/proxmox-virtual-environment/requirements'
      ],
      [
        'Proxmox VE · Administration guide (PDF)',
        'https://pve.proxmox.com/pve-docs/pve-admin-guide.pdf'
      ],
      ['ObserveifyNow', 'https://observeifynow.com/']
    ],
    related: ['tools/playwright-shards']
  },
  'tools/cosmos-db-ru': {
    en: [
      [
        'Where do I find the RU charge?',
        'For Azure Cosmos DB for NoSQL, record RequestCharge from each .NET SDK response. Keep reading while HasMoreResults is true, even if a page returns no items. Enter every reported charge once, including any zero. If you already have the total, enter it alone. Count complete executions per second.'
      ],
      [
        'How do I compare two queries?',
        'Check that both return the same results on the same data. Match parameters, consistency, page size and cache conditions. Each estimate adds reads/s × RU/read to executions/s × total RU/query. Clear B for a single estimate. For example, 30 executions/s at 12.50 RU with no point reads gives 375 RU/s. Measure latency separately.'
      ],
      [
        'Will this prevent throttling?',
        'This steady rate can hide bursts when pages arrive together. A single busy partition can still throttle. Compare the estimate with partition metrics and include writes, retries and background jobs separately before choosing provisioned throughput. This estimate covers reads and queries only.'
      ]
    ],
    pl: [
      [
        'Gdzie znaleźć koszt w RU?',
        'W Azure Cosmos DB for NoSQL odczytaj RequestCharge z każdej odpowiedzi zestawu SDK dla .NET. Dopóki HasMoreResults ma wartość true, pobieraj kolejne strony, nawet po pustej stronie. Wpisz każdy koszt raz, także zero. Jeśli masz już sumę, wpisz tylko ją. Policz pełne wykonania na sekundę.'
      ],
      [
        'Jak porównać dwa zapytania?',
        'Sprawdź, czy oba zwracają te same wyniki dla tych samych danych. Zachowaj te same parametry, poziom spójności, rozmiar strony i warunki buforowania. Dodaj iloczyn odczytów/s i RU na odczyt do iloczynu wykonań/s i sumy RU na zapytanie. Wyczyść B, aby sprawdzić tylko A. Na przykład 30 wykonań/s po 12,50 RU bez odczytów punktowych daje 375 RU/s. Czas odpowiedzi zmierz osobno.'
      ],
      [
        'Czy uniknę ograniczania żądań?',
        'Średnie tempo może ukryć skoki obciążenia przy pobieraniu wielu stron naraz. Nawet jedna mocno obciążona partycja może osiągnąć limit. Przed wyborem przepustowości porównaj wynik z metrykami partycji. Osobno uwzględnij zapisy, ponowienia i zadania w tle. Kalkulator obejmuje tylko odczyty i zapytania.'
      ]
    ],
    sources: [
      [
        'Microsoft Learn · Request charges',
        'https://learn.microsoft.com/en-us/azure/cosmos-db/find-request-unit-charge'
      ],
      [
        'Microsoft Learn · Pagination',
        'https://learn.microsoft.com/en-us/cosmos-db/query/pagination'
      ],
      [
        'Microsoft Learn · Query RU totals',
        'https://learn.microsoft.com/en-us/azure/cosmos-db/optimize-cost-reads-writes'
      ],
      [
        'Microsoft Learn · Partitioning',
        'https://learn.microsoft.com/en-us/azure/cosmos-db/partitioning'
      ]
    ],
    related: ['work/cosmos-db-to-azure-sql']
  },
  'tools/playwright-shards': {
    en: [
      [
        'How many shards should I try first?',
        'Start with one shard per available runner. Compare three shards with four in the example. Three finish together in 14 minutes. The fourth forces another wave and pushes the finish to 22 minutes.'
      ],
      [
        'What time goes in each field?',
        'Measure the full suite without setup at a fixed worker count. Divide that time evenly among shards, then add setup to each job. Multiply by the number of waves, rounding the shard-to-runner ratio up. Each runner here executes one job at a time.'
      ],
      [
        'Why might CI take longer?',
        'Playwright normally distributes files. With fullyParallel it can split individual tests, but equal counts can still hide one slow test. Check the longest shard and add queue time, retries and report merging separately. Runner minutes here measure job time before billing adjustments.'
      ]
    ],
    pl: [
      [
        'Od ilu części zacząć?',
        'Zacznij od jednej części na dostępną maszynę. W przykładzie porównaj trzy i cztery części. Trzy kończą się razem po 14 minutach. Czwarta wymusza kolejną turę i wydłuża czas do 22 minut.'
      ],
      [
        'Jakie czasy wpisać?',
        'Zmierz czas całego zestawu bez przygotowania przy stałej liczbie procesów roboczych. Podziel go równo na części i dodaj czas przygotowania każdego zadania. Pomnóż przez liczbę tur, czyli iloraz liczby części i maszyn zaokrąglony w górę. Maszyna wykonuje jedno zadanie naraz.'
      ],
      [
        'Dlaczego w CI trwa to dłużej?',
        'Playwright domyślnie rozdziela pliki. Opcja fullyParallel pozwala dzielić pojedyncze testy, ale przy równej liczbie testów jedna część może trwać dłużej. Sprawdź najwolniejszą część. Osobno dolicz kolejkę, ponowienia i scalanie raportów. Minuty pracy maszyn nie uwzględniają zasad rozliczeń.'
      ]
    ],
    sources: [
      ['Playwright · Sharding', 'https://playwright.dev/docs/test-sharding'],
      ['Playwright · Workers', 'https://playwright.dev/docs/test-parallel']
    ],
    related: ['work/selenium-to-playwright', 'tools/playwright-shard-balance']
  },
  'tools/playwright-shard-balance': {
    en: [
      [
        'How can the same 42 seconds of work finish later?',
        'In the synthetic CSV, orders drops from 10 s to 4 s while export rises from 4 s to 10 s. Two equal blocks take 24 s and 18 s. The previous timings put cart, profile and export together. That shard now takes 12 + 6 + 10 = 28 s. Its partner finishes in 14 s.'
      ],
      [
        'Try the control',
        'Choose stable timings to keep both columns identical. The same assignments now finish in 30 s by count and 22 s by prior time. Only the replay column changed. These are simulated schedules. Neither example measures Playwright performance.'
      ],
      [
        'How do I prepare my own CSV?',
        'Use the same project and worker settings for both runs. Enter one independent test or indivisible serial group per row, in suite order. Use an anonymous, unique ID of 1–40 characters. Start with an ASCII letter or digit and use only letters A–Z or a–z, digits, periods, underscores, slashes and hyphens after it. Follow it with two comma-separated times. The sample header is optional. For a test, take duration in milliseconds from one Playwright TestResult per run. For a serial group, measure the whole interval once. Omit skipped tests and combine sub-millisecond tests into a measurable group in both runs.'
      ],
      [
        'How are groups assigned?',
        'By count, take consecutive blocks of equal size and give the first shards one extra row each until the remainder is used. By prior time, start with the longest previous duration and assign each group to the shard with the lowest planned total. Break ties by input order, then shard number. This greedy rule can miss the best split. Playwright itself can split files or individual tests with fullyParallel. These two models do not reproduce its scheduler.'
      ],
      [
        'What limits the result?',
        'Assume one worker per shard, all starting together. Sum new times within each shard and take the largest sum. No plan can finish faster than its longest group or total work divided by shard count, rounded up to a millisecond. That bound may be unreachable. Keep setup, queues, retries and report merging separate. If the winner changes across runs, check which durations changed before changing CI.'
      ]
    ],
    pl: [
      [
        'Dlaczego te same 42 sekundy pracy mogą potrwać dłużej?',
        'W przykładowym pliku CSV czas grupy orders spada z 10 do 4 s, a grupy export rośnie z 4 do 10 s. Dwa bloki po trzy grupy zajmują 24 i 18 s. Na podstawie poprzednich czasów do jednej części trafiły cart, profile i export. Teraz trwa ona 12 + 6 + 10 = 28 s. Druga kończy się po 14 s.'
      ],
      [
        'Jak powtórzyć próbę kontrolną?',
        'Wybierz przykład ze stałymi czasami. Obie kolumny będą identyczne. Przy tym samym przydziale grup podział według liczby grup zajmie 30 s, a według czasu 22 s. Zmieniła się tylko ostatnia kolumna. Oba wyniki pochodzą z symulacji na fikcyjnych danych. Nie mierzą wydajności Playwrighta.'
      ],
      [
        'Jak przygotować własny CSV?',
        'Użyj tego samego projektu i tych samych ustawień procesów roboczych. Wpisz po jednym niezależnym teście lub nierozdzielnej grupie testów szeregowych w kolejności z zestawu. Nadaj każdej grupie unikalny, anonimowy identyfikator (1–40 znaków). Zacznij od litery alfabetu łacińskiego bez znaków diakrytycznych lub cyfry. Dalej możesz też użyć kropki, podkreślenia, ukośnika i łącznika. Po identyfikatorze wpisz dwa czasy, oddzielając pola przecinkami. Nagłówek z przykładu jest opcjonalny. Dla testu weź czas w milisekundach z pola duration jednego wyniku TestResult z każdego przebiegu. Dla grupy zmierz raz cały przedział. Uwzględnij tylko wykonane testy, a testy krótsze niż milisekunda połącz w mierzalną grupę w obu przebiegach.'
      ],
      [
        'Jak działa podział?',
        'Podział według liczby grup tworzy równe bloki kolejnych wierszy. Pozostałe wiersze powiększają pierwsze bloki o jeden wiersz każdy. Podział według czasu zaczyna od najdłuższej grupy z poprzedniego przebiegu i dodaje każdą kolejną do części o najmniejszej planowanej sumie czasów. Przy remisie decyduje kolejność wierszy, a dla części ich numer. Ta metoda zachłanna może pominąć najlepszy podział. Playwright dzieli zestaw na poziomie plików lub pojedynczych testów z opcją fullyParallel. Symulacja nie odtwarza jego algorytmu.'
      ],
      [
        'Jak interpretować wynik?',
        'Każda część ma jeden proces roboczy. Wszystkie ruszają razem. Zsumuj nowe czasy w każdej części i wybierz największą sumę. Dolna granica to większa z dwóch liczb — czas najdłuższej grupy albo suma czasów podzielona przez liczbę części i zaokrąglona w górę do milisekundy. Osiągnięcie tej granicy nie zawsze jest możliwe. Osobno dolicz przygotowanie, kolejkę, ponowienia i scalanie raportów. Jeśli kolejny przebieg zmieni wynik porównania, przed zmianą CI sprawdź, które grupy przyspieszyły lub zwolniły.'
      ]
    ],
    sources: [
      ['Playwright · Sharding', 'https://playwright.dev/docs/test-sharding'],
      [
        'Playwright · TestResult.duration',
        'https://playwright.dev/docs/api/class-testresult#test-result-duration'
      ],
      [
        'CircleCI · Test splitting and parallelism',
        'https://circleci.com/docs/guides/optimize/parallelism-faster-jobs/'
      ]
    ],
    related: ['tools/playwright-shards', 'work/selenium-to-playwright']
  },
  'work/cosmos-db-to-azure-sql': {
    en: [
      [
        'What did I work on?',
        'I led a microservice migration from Azure Cosmos DB to Azure SQL with Entity Framework Core, including data migration and cleanup. The order example below is fictional. It shows a check you can reproduce without production records.'
      ],
      [
        'What can a matching row count hide?',
        'Imagine two tenants with an order numbered 42 in each. Tenant A has two order lines and tenant B has one. A target with one line for A and two for B passes a total-count check. Both orders are wrong.'
      ],
      [
        'Which keys should survive?',
        'For this container, use the tenant partition key together with the document ID. Keep that pair on the order or in a mapping table. Join each line to its mapped parent, then compare the set of parent keys, line counts and amounts per key at the same cutoff. Check for orphans in both directions.'
      ],
      [
        'Where does EF Core fit?',
        'Review the generated SQL for schema changes separately from the document import. On a disposable target, import the sample twice. Expect two orders and three lines both times. Change one amount while keeping all counts fixed to verify that the comparison catches it.'
      ],
      [
        'How many RUs does the source check use?',
        'Suppose an order check returns a 3.25 RU page, an empty 1 RU page and a final 2.75 RU page. That totals 7 RU. Two such checks per second with no other reads use 14 RU/s.',
        { path: 'tools/cosmos-db-ru', label: 'Compare page charges for two queries' }
      ]
    ],
    pl: [
      [
        'Za co odpowiadałem?',
        'Kierowałem migracją mikrousługi z Azure Cosmos DB do Azure SQL z użyciem Entity Framework Core. Prace obejmowały przeniesienie i uporządkowanie danych. Poniższe zamówienia są fikcyjne. Pozwalają powtórzyć kontrolę bez danych produkcyjnych.'
      ],
      [
        'Co ukrywa zgodna liczba wierszy?',
        'Dwóch najemców ma po jednym zamówieniu o numerze 42. Zamówienie A ma dwie pozycje, a B jedną. Po migracji A ma jedną pozycję, a B dwie. Łączna liczba się zgadza, choć oba zamówienia są błędne.'
      ],
      [
        'Które klucze zachować?',
        'W tym kontenerze identyfikator najemcy jest kluczem partycji. Zachowaj go razem z identyfikatorem dokumentu w zamówieniu lub tabeli mapowań. Przypisz każdą pozycję do zamówienia. Dla tego samego momentu porównaj klucze, liczbę pozycji i kwoty dla każdego klucza. Sprawdź brakujące powiązania w obu kierunkach.'
      ],
      [
        'Jaką rolę pełni EF Core?',
        'Sprawdź wygenerowany SQL zmieniający schemat niezależnie od importu dokumentów. W testowej bazie uruchom import przykładu dwa razy. Po każdym przebiegu powinny pozostać dwa zamówienia i trzy pozycje. Zmień jedną kwotę bez zmiany liczby wierszy i sprawdź, czy porównanie wykryje błąd.'
      ],
      [
        'Ile RU zużywa kontrola po stronie źródła?',
        'Załóżmy, że kontrola zamówień zwraca stronę za 3,25 RU, pustą stronę za 1 RU i ostatnią za 2,75 RU. Całe zapytanie zużywa 7 RU. Dwa takie wykonania na sekundę bez innych odczytów dają 14 RU/s.',
        { path: 'tools/cosmos-db-ru', label: 'Porównaj koszty stron dwóch zapytań' }
      ]
    ],
    sources: [
      [
        'Microsoft Learn · Cosmos DB resources',
        'https://learn.microsoft.com/en-us/azure/cosmos-db/resource-model'
      ],
      [
        'Microsoft Learn · EF Core migrations',
        'https://learn.microsoft.com/en-us/ef/core/managing-schemas/migrations/applying'
      ]
    ],
    related: ['tools/cosmos-db-ru']
  },
  'work/selenium-to-playwright': {
    en: [
      [
        'What changed in my work?',
        'I worked on moving browser automation from Selenium in C# toward Playwright in TypeScript. Here is a small example using this public portfolio. It illustrates how to check parity without exposing an employer’s test suite.'
      ],
      [
        'What does a language test need to prove?',
        'Start on the English homepage with no saved preference. Open the language menu and choose Polski. The document language should change to pl, the address to /pl/ and the heading to “Kim jest Bartosz Litwa?”. Reload and verify the same heading again.',
        {
          path: 'work/react-prerendering',
          fragment: '#hreflang',
          label: 'Check canonical and hreflang links in both HTML responses'
        }
      ],
      [
        'Which waits can I remove?',
        'Locate the language control by its accessible name. After selecting Polish, use an awaited locator assertion such as await expect(page.getByRole("heading", { name: "Kim jest Bartosz Litwa?" })).toBeVisible(). It retries while the page updates. A fixed delay can pass before the translation appears.'
      ],
      [
        'How do I catch a false pass?',
        'Opening /pl/ again only tests the address. Reopen / in the same context to check the saved choice. Then open / in a clean context to verify the English default. Run both cases independently before splitting the suite across CI machines.'
      ]
    ],
    pl: [
      [
        'Co zmieniłem w pracy?',
        'Pracowałem nad przejściem z automatyzacji w Selenium i C# na Playwright i TypeScript. Przykład z mojego portfolio pokazuje, jak porównać zakres testów bez ujawniania kodu pracodawcy.'
      ],
      [
        'Co powinien sprawdzić test języka?',
        'Otwórz angielską stronę główną bez zapisanego wyboru. W menu języka wybierz Polski. Dokument powinien mieć język pl, adres /pl/ i nagłówek „Kim jest Bartosz Litwa?”. Odśwież stronę i sprawdź nagłówek ponownie.',
        {
          path: 'work/react-prerendering',
          fragment: '#hreflang',
          label: 'Sprawdź canonical i hreflang w obu odpowiedziach HTML'
        }
      ],
      [
        'Kiedy można usunąć stałe opóźnienie?',
        'Znajdź przycisk języka po nazwie dostępnej dla czytników ekranu. Po wyborze języka użyj asercji await expect(page.getByRole("heading", { name: "Kim jest Bartosz Litwa?" })).toBeVisible(). Playwright powtarza sprawdzenie podczas aktualizacji strony. Stałe opóźnienie może upłynąć przed wyświetleniem tłumaczenia.'
      ],
      [
        'Jak wykryć pozorny sukces?',
        'Ponowne otwarcie /pl/ sprawdza tylko adres. Otwórz / w tym samym kontekście, aby sprawdzić zapamiętany wybór. W nowym kontekście otwórz / i potwierdź domyślny angielski. Uruchom oba przypadki niezależnie przed rozdzieleniem testów na maszyny CI.'
      ]
    ],
    sources: [
      ['Playwright · Assertions', 'https://playwright.dev/docs/test-assertions'],
      ['Playwright · Isolation', 'https://playwright.dev/docs/browser-contexts']
    ],
    related: ['tools/playwright-shards', 'tools/playwright-shard-balance']
  },
  'work/react-prerendering': {
    en: [
      [
        'What problem did the portfolio have?',
        'A link to a section such as /#experience moves the reader within the same document. A Polish reader needs a shareable address that returns Polish headings and experience before the browser runs React. On this site that address is /pl/.'
      ],
      [
        'How does the build handle lazy sections?',
        'The build renders the React tree for each language with prerenderToNodeStream. After the lazy imports resolve, it serializes the tree as static markup. It includes the section styles from the Vite manifest so the work history remains readable without JavaScript.'
      ],
      [
        'How do the two versions stay connected?',
        'The English and Polish pages each declare their own canonical URL. Both link to the same pair of language alternatives. A tool links to its translated tool page, so switching languages keeps the reader on the same task.'
      ],
      [
        'How can I verify this?',
        'Disable JavaScript and open /pl/. Find “Kim jest Bartosz Litwa?” and follow a calculator link. Check that the example result is visible. Re-enable JavaScript, reload and change one number. The result should update without adding input values to the URL.'
      ]
    ],
    pl: [
      [
        'Jaki problem miało portfolio?',
        'Link /#experience przenosi czytelnika do sekcji tego samego dokumentu. Polska wersja potrzebuje własnego adresu, pod którym serwer zwróci polskie nagłówki i opis doświadczenia jeszcze przed uruchomieniem Reacta. Tutaj jest to /pl/.'
      ],
      [
        'Co z sekcjami wczytywanymi na żądanie?',
        'Podczas budowania witryny prerenderToNodeStream renderuje drzewo Reacta dla każdego języka. Po zakończeniu importów skrypt zapisuje statyczny HTML. Dołącza style sekcji na podstawie manifestu Vite, dzięki czemu historię pracy można przeczytać bez JavaScriptu.'
      ],
      [
        'Jak połączyć obie wersje?',
        'Strony polska i angielska wskazują własne adresy kanoniczne i tę samą parę wersji językowych. Link do tłumaczenia kalkulatora otwiera ten sam kalkulator w drugim języku.'
      ],
      [
        'Jak to sprawdzić?',
        'Wyłącz JavaScript i otwórz /pl/. Znajdź nagłówek „Kim jest Bartosz Litwa?” i przejdź do kalkulatora. Sprawdź, czy widać wynik przykładu. Włącz JavaScript, odśwież stronę i zmień jedną liczbę. Wynik powinien się zmienić bez dopisywania danych do adresu.'
      ]
    ],
    sources: [
      [
        'React · prerenderToNodeStream',
        'https://react.dev/reference/react-dom/static/prerenderToNodeStream'
      ],
      [
        'Google Search Central · hreflang',
        'https://developers.google.com/search/docs/specialty/international/localized-versions'
      ],
      [
        'Google Search Central · canonical',
        'https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls'
      ],
      [
        'Google Search Central · x-default',
        'https://developers.google.com/search/blog/2023/05/x-default'
      ]
    ],
    related: ['work/selenium-to-playwright']
  }
};
