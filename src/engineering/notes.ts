import type pages from '../data/engineering.json';

type Path = keyof typeof pages;
interface Note {
  en: [string, string][];
  pl: [string, string][];
  sources: [string, string][];
  related: Path;
}

export const notes: Record<Path, Note> = {
  'tools/proxmox-ram': {
    en: [
      [
        'How much RAM survives a node failure?',
        'Subtract the memory reserved for the host and storage from each node, then multiply by the number of surviving nodes. Enter the full memory budget for all guests, including those that need to restart. This model assumes equal nodes and no memory overcommit.'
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
        'https://proxmox.com/en/products/proxmox-virtual-environment/requirements'
      ],
      [
        'Proxmox VE · Administration guide (PDF)',
        'https://pve.proxmox.com/pve-docs/pve-admin-guide.pdf'
      ],
      ['ObserveifyNow', 'https://observeifynow.com/']
    ],
    related: 'tools/playwright-shards'
  },
  'tools/cosmos-db-ru': {
    en: [
      [
        'Where do I find the RU charge?',
        'Read the request charge from an SDK response or the portal for a representative operation. For a paged query, sum all page charges once. A query returning three pages at 4 RU each costs 12 RU per execution. Enter 12 and count executions, not pages.'
      ],
      [
        'How do I estimate a busy second?',
        'Multiply each operation count by its measured charge and add the two products. Use measurements from the same interval and consistency level. Enter zero for an unused operation count. The example charges are illustrative.'
      ],
      [
        'Will this prevent throttling?',
        'A single busy partition can still throttle. Compare the estimate with partition metrics and include writes, retries and background jobs separately before choosing provisioned throughput. This estimate covers reads and queries only.'
      ]
    ],
    pl: [
      [
        'Gdzie znaleźć koszt w RU?',
        'Odczytaj koszt typowej operacji z odpowiedzi SDK lub portalu. Dla zapytania ze stronicowaniem zsumuj koszty wszystkich stron. Trzy strony po 4 RU kosztują 12 RU na wykonanie. Wpisz 12 i policz wykonania, nie strony.'
      ],
      [
        'Jak oszacować obciążenie w szczycie?',
        'Pomnóż liczbę operacji każdego typu przez zmierzony koszt i dodaj oba wyniki. Użyj danych z tej samej sekundy i tego samego poziomu spójności. Dla niewykonywanej operacji wpisz zero w polu liczby operacji. Koszty w przykładzie są umowne.'
      ],
      [
        'Czy uniknę ograniczania żądań?',
        'Nawet jedna mocno obciążona partycja może osiągnąć limit. Przed wyborem przepustowości porównaj wynik z metrykami partycji. Osobno uwzględnij zapisy, ponowienia i zadania w tle. Kalkulator obejmuje tylko odczyty i zapytania.'
      ]
    ],
    sources: [
      [
        'Microsoft Learn · Request charges',
        'https://learn.microsoft.com/en-us/azure/cosmos-db/optimize-cost-queries'
      ],
      [
        'Microsoft Learn · Partitioning',
        'https://learn.microsoft.com/en-us/azure/cosmos-db/partitioning'
      ]
    ],
    related: 'work/cosmos-db-to-azure-sql'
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
    related: 'work/selenium-to-playwright'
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
    related: 'tools/cosmos-db-ru'
  },
  'work/selenium-to-playwright': {
    en: [
      [
        'What changed in my work?',
        'I worked on moving browser automation from Selenium in C# toward Playwright in TypeScript. Here is a small example using this public portfolio. It illustrates how to check parity without exposing an employer’s test suite.'
      ],
      [
        'What does a language test need to prove?',
        'Start on the English homepage with no saved preference. Open the language menu and choose Polski. The document language should change to pl, the address to /pl/ and the heading to “Kim jest Bartosz Litwa?”. Reload and verify the same heading again.'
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
        'Otwórz angielską stronę główną bez zapisanego wyboru. W menu języka wybierz Polski. Dokument powinien mieć język pl, adres /pl/ i nagłówek „Kim jest Bartosz Litwa?”. Odśwież stronę i sprawdź nagłówek ponownie.'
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
    related: 'tools/playwright-shards'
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
      ]
    ],
    related: 'work/selenium-to-playwright'
  }
};
