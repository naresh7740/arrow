import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const app = fileURLToPath(new URL('../', import.meta.url));
const unity = process.argv.slice(2).find((arg) => !arg.startsWith('--')) ?? join(app, '../Arrows-main');
const game = join(unity, 'Assets/_Game');
const read = (file) => readFileSync(file, 'utf8').replaceAll('\r', '');
const field = (body, name) => body.match(new RegExp('^ +'+name+': *(.*)$', 'm'))?.[1];
const documents = (body) => [...body.matchAll(/^--- !u!(\d+) &(-?\d+)(?: (stripped))?\n([\s\S]*?)(?=^--- |$(?![\s\S]))/gm)]
  .map(([, type, id, stripped, data]) => ({ type, id, stripped, data }));
const fileId = (value = '') => value.match(/fileID: (-?\d+)/)?.[1] ?? '0';
const guid = (value = '') => value.match(/guid: ([a-f0-9]+)/)?.[1];
const vector = (value = '') => Object.fromEntries([...value.matchAll(/([xyzw]): ([^,}]+)/g)].map(([, axis, n]) => [axis, Number(n)]));
const props = (body) => [...body.matchAll(/target: \{fileID: (-?\d+)[^\n]*\n +propertyPath: '?([^'\n]+)'?\n +value: *([^\n]*)\n +objectReference: ([^\n]*)/g)]
  .map(([, target, key, value, ref]) => ({ target, key, value, ref }));
const transform = (doc, overrides = []) => {
  const readVector = (key) => {
    const result = vector(field(doc.data, key));
    for (const { key: path, value } of overrides) {
      if (path.startsWith(key + '.')) result[path.at(-1)] = Number(value);
    }
    return result;
  };
  return { position: readVector('m_LocalPosition'), scale: readVector('m_LocalScale'), rotation: readVector('m_LocalRotation') };
};
function apply(point, { position, scale, rotation: q }) {
  const x = point.x * scale.x, y = point.y * scale.y, z = point.z * scale.z;
  const a = 2 * (q.y * z - q.z * y), b = 2 * (q.z * x - q.x * z), c = 2 * (q.x * y - q.y * x);
  return {
    x: position.x + x + q.w * a + q.y * c - q.z * b,
    y: position.y + y + q.w * b + q.z * a - q.x * c,
    z: position.z + z + q.w * c + q.x * b - q.y * a,
  };
}

const linePath = join(game, 'Resources/Line/Line (1).prefab');
const lineGuid = read(linePath + '.meta').match(/^guid: (\w+)/m)[1];
const template = documents(read(linePath));
const renderer = template.find((doc) => doc.type === '120');
const root = template.find((doc) => doc.type === '4' && fileId(field(doc.data, 'm_GameObject')) === fileId(field(renderer.data, 'm_GameObject')));
const head = template.find((doc) => doc.type === '58');
const headTransform = template.find((doc) => doc.type === '4' && fileId(field(doc.data, 'm_GameObject')) === fileId(field(head.data, 'm_GameObject')));
const defaults = Object.fromEntries(template.flatMap((doc) =>
  ['speed', 'widthMultiplier', 'destroyDelay', 'thickness', 'extraLenght'].flatMap((key) => {
    const value = field(doc.data, key);
    return value === undefined ? [] : [[key, { id: doc.id, value: Number(value) }]];
  }),
));
const scene = read(join(game, 'Scenes/GameScene.unity'));
const sceneProperties = props(scene);
const lives = Number(field(scene, '_maxLives'));
const levelDir = join(game, 'Resources/Levels');
const sources = new Map(readdirSync(levelDir).filter((name) => name.endsWith('.prefab')).map((name) =>
  [read(join(levelDir, name + '.meta')).match(/^guid: (\w+)/m)[1], name],
));
const count = Number(sceneProperties.find(({ key }) => key === '_levels.Array.size').value);
const levels = Array.from({ length: count }, (_, index) => {
  const name = sources.get(guid(sceneProperties.find(({ key }) => key === '_levels.Array.data[' + index + ']').ref));
  const source = documents(read(join(levelDir, name)));
  const byId = new Map(source.map((doc) => [doc.id, doc]));
  const arrows = source.filter((doc) => doc.type === '1001' && guid(field(doc.data, 'm_SourcePrefab')) === lineGuid).map((doc) => {
    const changes = props(doc.data);
    const value = (target, key, fallback) => changes.find((change) => change.target === target && change.key === key)?.value ?? fallback;
    const config = (key) => Number(value(defaults[key].id, key === 'widthMultiplier' ? 'm_Parameters.widthMultiplier' : key, defaults[key].value));
    const chain = [transform(root, changes.filter(({ target }) => target === root.id))];
    for (let id = fileId(field(doc.data, 'm_TransformParent')); id !== '0';) {
      const parent = byId.get(id);
      if (!parent || parent.stripped || chain.length > 30) throw Error('Unsupported ancestor ' + id + ' in ' + name);
      chain.push(transform(parent));
      id = fileId(field(parent.data, 'm_Father'));
    }
    const worldSpace = Number(value(renderer.id, 'm_UseWorldSpace', field(renderer.data, 'm_UseWorldSpace')));
    const size = Number(value(renderer.id, 'm_Positions.Array.size', 0));
    const local = Array.from({ length: size }, (_, i) => Object.fromEntries(['x', 'y', 'z'].map((axis) =>
      [axis, Number(value(renderer.id, 'm_Positions.Array.data[' + i + '].' + axis, 0))],
    )));
    const world = (point) => chain.reduce(apply, point);
    const points = (worldSpace ? local : local.map(world)).map(({ x, y }) => [x, y]);
    const last = points.at(-1), previous = points.at(-2);
    const length = points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - points[i][0], p[1] - points[i][1]), 0);
    const directionLength = last && previous ? Math.hypot(last[0] - previous[0], last[1] - previous[1]) : 0;
    if (!directionLength) throw Error('Invalid final segment: ' + name + '/' + doc.id);
    const origin = world({ x: 0, y: 0, z: 0 });
    const axis = world({ x: 1, y: 0, z: 0 });
    const scale = Math.hypot(axis.x - origin.x, axis.y - origin.y);
    const localLast = local.at(-1), localPrevious = local.at(-2);
    const localDirectionLength = Math.hypot(localLast.x - localPrevious.x, localLast.y - localPrevious.y, localLast.z - localPrevious.z);
    return {
      id: doc.id, name: value(fileId(field(root.data, 'm_GameObject')), 'm_Name', 'Line'), points, length,
      direction: [(last[0] - previous[0]) / directionLength, (last[1] - previous[1]) / directionLength],
      speed: config('speed') * (worldSpace ? 1 : directionLength / localDirectionLength), width: config('widthMultiplier'),
      destroyDelay: config('destroyDelay'), thickness: config('thickness') * scale,
      extension: config('extraLenght'), headRadius: Number(value(head.id, 'm_Radius', field(head.data, 'm_Radius'))) * scale * transform(headTransform).scale.x,
      color: '#000000', failureColor: '#ff0000',
    };
  });
  const xs = arrows.flatMap(({ points }) => points.map(([x]) => x));
  const ys = arrows.flatMap(({ points }) => points.map(([, y]) => y));
  const bounds = { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
  if (!arrows.length) throw Error('Empty level ' + name);
  const levelSetting = (key, fallback) => Number(source.map((doc) => field(doc.data, key)).find((value) => value !== undefined) ?? fallback);
  return {
    id: index + 1, source: name, lives, bounds,
    winCoins: levelSetting('_winCoins', 10),
    failCoins: levelSetting('_failCoins', 0),
    authoredTime: levelSetting('_levelTime', 120),
    arrows,
  };
});
const output = JSON.stringify(levels);
const destination = join(app, 'src/game/levels/levels.json');
if (process.argv.includes('--check')) {
  if (read(destination).trim() !== output) throw Error('Committed levels differ from Unity extraction');
} else {
  writeFileSync(destination, output + '\n');
}
console.log(levels.map(({id, arrows}) => id + ': ' + arrows.length).join(', '));
