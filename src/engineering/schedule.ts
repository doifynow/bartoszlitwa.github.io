interface Group {
  id: string;
  prior: number;
  replay: number;
}

export function parseTimings(text: string) {
  const lines = text.trim().split(/\r?\n/, 202);
  if (lines[0] === 'id,prior_ms,replay_ms') lines.shift();
  if (lines.length < 2 || lines.length > 200) return { error: 'count' } as const;

  const ids = new Set<string>();
  const groups: Group[] = [];
  for (const [i, line] of lines.entries()) {
    const fields = line.split(',').map((field) => field.trim());
    const [id, prior, replay] = fields;
    if (
      fields.length !== 3 ||
      !/^[a-zA-Z0-9][a-zA-Z0-9._/-]{0,39}$/.test(id) ||
      ids.has(id) ||
      ![prior, replay].every((field) => /^\d{1,8}$/.test(field) && Number(field) > 0)
    )
      return { error: 'row', row: i + 1 } as const;
    ids.add(id);
    groups.push({ id, prior: Number(prior), replay: Number(replay) });
  }
  return { groups };
}

function shards(count: number) {
  return Array.from({ length: count }, () => ({ ids: [] as string[], prior: 0, replay: 0 }));
}

function add(shard: ReturnType<typeof shards>[number], group: Group) {
  shard.ids.push(group.id);
  shard.prior += group.prior;
  shard.replay += group.replay;
}

export function compareShards(groups: Group[], count: number) {
  const blocks = shards(count);
  const timed = shards(count);
  let offset = 0;
  for (const [i, shard] of blocks.entries()) {
    const size = Math.floor(groups.length / count) + Number(i < groups.length % count);
    for (const group of groups.slice(offset, offset + size)) add(shard, group);
    offset += size;
  }

  // Stable sort and first minimum make ties reproducible. Never plan from replay times.
  for (const group of [...groups].sort((a, b) => b.prior - a.prior)) {
    const lightest = timed.reduce((a, b) => (a.prior <= b.prior ? a : b));
    add(lightest, group);
  }

  const total = groups.reduce((sum, group) => sum + group.replay, 0);
  const bound = Math.max(Math.ceil(total / count), ...groups.map((group) => group.replay));
  const finish = (plan: typeof blocks) => Math.max(...plan.map((shard) => shard.replay));
  return { blocks, timed, bound, total, blockTime: finish(blocks), timedTime: finish(timed) };
}
