// Members stay in battle order within each rank (left to right), with adjacent duplicates counted.
export function encounterPortraits(data, enemies, positions) {
  const ranks = [[], [], []];
  enemies.map((species, index) => ({species, ...positions[index]}))
    .sort((a, b) => a.lane - b.lane)
    .forEach(({species, depth}) => {
      const members = ranks[depth], previous = members.at(-1);
      if (previous?.id === species) { previous.count++; return; }
      const enemy = data.enemies[species];
      members.push({id: species, name: enemy.name, image: data.assets.images[enemy.sprite], count: 1});
    });
  return ranks;
}
