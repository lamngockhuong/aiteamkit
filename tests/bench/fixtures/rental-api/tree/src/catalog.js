// The tools the shop rents out, each with its price per day.

const TOOLS = {
  'tile-saw': { name: 'Tile saw', dayRate: 4000 },
  'floor-sander': { name: 'Floor sander', dayRate: 5500 },
  'jack-hammer': { name: 'Jack hammer', dayRate: 7000 },
};

export function toolOf(id) {
  if (!Object.hasOwn(TOOLS, id)) throw new RangeError(`unknown tool ${id}`);
  return { id, ...TOOLS[id] };
}

export const listTools = () => Object.keys(TOOLS).map(toolOf);
