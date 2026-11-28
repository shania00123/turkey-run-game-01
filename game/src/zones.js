// The five escape zones, from the barn to the pardon ceremony field. Each
// zone raises the scroll speed, tightens the spawn gap, and re-skins the
// backdrop so a screenshot always shows which leg of the escape it is.
export const ZONES = [
  {
    name: 'Barn Breakout',
    goalMeters: 800,
    speed: 330,
    spawnGap: [520, 780],
    skyTop: '#7ec8f7',
    skyBottom: '#dff3ff',
    hill: '#8fce6e',
    ground: '#b98a4e',
    groundDark: '#9a6f3a',
    accent: '#c0392b',
    backdrop: 'barn',
    obstacles: ['fence', 'hay', 'dog'],
  },
  {
    name: 'Cornfield Sprint',
    goalMeters: 1000,
    speed: 375,
    spawnGap: [470, 700],
    skyTop: '#6fb7f2',
    skyBottom: '#eaf7d8',
    hill: '#a5c94f',
    ground: '#c9a35c',
    groundDark: '#a97f3d',
    accent: '#e67e22',
    backdrop: 'corn',
    obstacles: ['fence', 'hay', 'dog', 'knife'],
  },
  {
    name: 'Pumpkin Patch',
    goalMeters: 1200,
    speed: 420,
    spawnGap: [430, 640],
    skyTop: '#f7b267',
    skyBottom: '#fdeeda',
    hill: '#c97b3f',
    ground: '#a9713f',
    groundDark: '#8a5727',
    accent: '#d35400',
    backdrop: 'pumpkins',
    obstacles: ['fence', 'hay', 'oven', 'dog', 'knife'],
  },
  {
    name: 'Kitchen Gauntlet',
    goalMeters: 1400,
    speed: 465,
    spawnGap: [400, 590],
    skyTop: '#5d6d7e',
    skyBottom: '#d6dbdf',
    hill: '#85929e',
    ground: '#7f8c8d',
    groundDark: '#626f70',
    accent: '#e74c3c',
    backdrop: 'kitchen',
    obstacles: ['oven', 'knife', 'dog', 'fence', 'oven'],
  },
  {
    name: 'Freedom Fields',
    goalMeters: 1600,
    speed: 510,
    spawnGap: [370, 550],
    skyTop: '#f9c74f',
    skyBottom: '#fff3c4',
    hill: '#90be6d',
    ground: '#b08945',
    groundDark: '#8f6c2f',
    accent: '#2a9d8f',
    backdrop: 'freedom',
    obstacles: ['fence', 'oven', 'knife', 'dog', 'hay'],
  },
];

export function zoneAt(index) {
  return ZONES[Math.min(index, ZONES.length - 1)];
}

export function totalGoalMeters() {
  return ZONES.reduce((sum, zone) => sum + zone.goalMeters, 0);
}
