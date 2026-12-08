import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const root = fileURLToPath(new URL('../', import.meta.url));
const android = join(root, 'android');
const windows = process.platform === 'win32';
const wrapper = join(android, windows ? 'gradlew.bat' : 'gradlew');
const [action, ...flags] = process.argv.slice(2);
const usage = 'Usage: yarn clean | yarn build [-i | -install | --install] | yarn build:install';

function run(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, stdio: 'inherit' });
  if (result.error) console.error(result.error.message);
  if (result.status !== 0) process.exit(result.status ?? 1);
}

if (flags.length === 1 && flags[0] === '--help') {
  console.log(usage);
  process.exit(0);
}

let task;
if (action === 'clean' && flags.length === 0) {
  task = 'clean';
} else if (action === 'build' && flags.length === 0) {
  task = ':app:assembleRelease';
} else if (action === 'build' && flags.length === 1 && ['-i', '-install', '--install'].includes(flags[0])) {
  task = ':app:installRelease';
} else {
  console.error(usage);
  process.exit(2);
}

if (!existsSync(wrapper)) {
  if (task === 'clean') {
    console.log('No generated Android project to clean.');
    process.exit(0);
  }
  const expoCli = join(dirname(require.resolve('expo/package.json')), 'bin', 'cli');
  run(process.execPath, [expoCli, 'prebuild', '--platform', 'android', '--no-install'], root);
}

if (windows) {
  run(process.env.ComSpec || 'cmd.exe', ['/d', '/c', 'gradlew.bat', task], android);
} else {
  run('sh', [wrapper, task], android);
}
