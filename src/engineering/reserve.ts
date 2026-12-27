export interface ReserveRow {
  label: string;
  reserve: number;
  perNode: number;
  capacity: number;
  balance: number;
}

export interface ReservePlan {
  rows: ReserveRow[];
  summary: string;
  csv: string;
}

export function reservePlan(
  nodes: number,
  ram: number,
  reserve: number,
  guests: number,
  pl: boolean
): ReservePlan {
  // Keep the entire boundary calculation in hundredths of a GiB.
  const memory = Math.round(ram * 100);
  const demand = Math.round(guests * 100);
  const survivors = nodes - 1;
  const limit = memory - Math.ceil(demand / survivors);
  function scenario(label: string, reserved: number): ReserveRow {
    const usable = memory - reserved;
    const capacity = usable * survivors;
    return {
      label,
      reserve: reserved / 100,
      perNode: usable / 100,
      capacity: capacity / 100,
      balance: (capacity - demand) / 100
    };
  }

  const rows = [scenario(pl ? 'Twój plan' : 'Your plan', Math.round(reserve * 100))];
  let summary: string;
  if (limit < 0) {
    summary = pl
      ? 'Nawet bez rezerwy brakuje RAM na wszystkich gości.'
      : 'Even with zero reserve, the surviving nodes lack enough RAM for all guests.';
    if (reserve > 0) rows.push(scenario(pl ? 'Bez rezerwy' : 'No reserve', 0));
  } else if (demand === 0) {
    summary = pl
      ? 'Wpisz przydział RAM gości, aby wyznaczyć limit rezerwy.'
      : 'Enter a guest budget to find the reserve limit.';
  } else {
    const value = (limit / 100).toLocaleString(pl ? 'pl-PL' : 'en-US');
    summary = pl
      ? `Limit rezerwy na węzeł wynosi ${value} GiB. Osobno sprawdź potrzeby hosta i rozmieszczenie gości.`
      : `The reserve limit is ${value} GiB per node. Check actual host needs and guest placement separately.`;
    rows.push(scenario('Limit', limit));
    if (limit + 1 < memory) rows.push(scenario(pl ? 'Powyżej' : 'Over limit', limit + 1));
  }

  const header = pl
    ? 'Wariant;Węzły;RAM na węzeł (GiB);Goście (GiB);Rezerwa na węzeł (GiB);Dla gości na węzeł (GiB);Po awarii węzła (GiB);Bilans (GiB)'
    : 'Scenario,Nodes,RAM per node (GiB),Guest demand (GiB),Reserve per node (GiB),Usable per node (GiB),After one failure (GiB),Balance (GiB)';
  const lines = rows.map((row) => {
    const fields = [nodes, ram, guests, row.reserve, row.perNode, row.capacity, row.balance];
    return [row.label, ...fields.map((number) => String(number).replace('.', pl ? ',' : '.'))].join(
      pl ? ';' : ','
    );
  });
  return { rows, summary, csv: [header, ...lines].join('\r\n') };
}
