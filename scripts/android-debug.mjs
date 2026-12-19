import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const androidRoot = path.join(projectRoot, 'android');
if (!existsSync(androidRoot)) {
  console.error('Brak katalogu android/. Najpierw wykonaj: npm run android:add');
  process.exitCode = 2;
} else {
  const executable = process.platform === 'win32' ? 'gradlew.bat' : './gradlew';
  const result = spawnSync(executable, ['assembleDebug'], {
    cwd: androidRoot,
    stdio: 'inherit',
    shell: process.platform === 'win32'
  });
  if (result.error) {
    console.error(`Nie udało się uruchomić Gradle: ${result.error.message}`);
    process.exitCode = 1;
  } else {
    process.exitCode = result.status ?? 1;
  }
}
