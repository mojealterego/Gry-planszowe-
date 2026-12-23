#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { copyFile, lstat, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const EXPECTED_SHA256 = '8fefe4d1424ac0afcd136e8aaf29cd07301f2e5d92321aa472cc5a65ad779668';
const ROOT_NAME = 'boardverse-max';
const FILE_COUNT = 75;
const DIRS = ['assets', 'public', 'scripts', 'src', 'tests'];
const ROOT_FILES = ['.gitignore', 'capacitor.config.json', 'index.html', 'package.json'];
const MANIFEST = 'docs/SOURCE_PACKAGE_IMPORT.json';

function run(command, args, cwd, label) {
  const result = spawnSync(command, args, { cwd, encoding: 'utf8', stdio: 'inherit', shell: false });
  if (result.error || result.status !== 0) {
    throw new Error(label + ' failed: ' + (result.error?.message || String(result.status)));
  }
}

function hash(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

async function hashPath(filePath) {
  return hash(await readFile(filePath));
}

async function walk(directory, relative = '') {
  const files = [];
  const entries = await readdir(directory, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const childRelative = relative ? relative + '/' + entry.name : entry.name;
    const childPath = path.join(directory, entry.name);
    const details = await lstat(childPath);
    if (details.isSymbolicLink()) throw new Error('Symlink refused: ' + childRelative);
    if (details.isDirectory()) files.push(...await walk(childPath, childRelative));
    else if (details.isFile()) files.push(childRelative);
    else throw new Error('Unsupported file type: ' + childRelative);
  }
  return files;
}

function checkArchivePath(entry) {
  const normalized = entry.replace(/\\/g, '/');
  if (normalized.startsWith('/') || /^[A-Za-z]:/.test(normalized)) return false;
  if (normalized.split('/').includes('..')) return false;
  return normalized === ROOT_NAME || normalized.startsWith(ROOT_NAME + '/');
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length !== 1 || args[0] === '--help') {
    process.stdout.write('Usage: node scripts/import-source-package.mjs /path/BoardVerse-MAX-1.2-Source.zip\n');
    process.stdout.write('Requires a clean Git tree on main. Never deletes files or commits/pushes.\n');
    if (args.length !== 1) return;
    return;
  }

  const repo = process.cwd();
  const archive = path.resolve(args[0]);
  const branch = spawnSync('git', ['branch', '--show-current'], { cwd: repo, encoding: 'utf8' });
  if (branch.status !== 0 || branch.stdout.trim() !== 'main') throw new Error('The active branch must be main.');
  const status = spawnSync('git', ['status', '--porcelain'], { cwd: repo, encoding: 'utf8' });
  if (status.status !== 0 || status.stdout.trim()) throw new Error('The Git working tree must be clean before import.');

  const archiveInfo = await lstat(archive);
  if (!archiveInfo.isFile() || archiveInfo.size > 100 * 1024 * 1024) throw new Error('Invalid archive or archive exceeds 100 MB.');
  const archiveHash = await hashPath(archive);
  if (archiveHash !== EXPECTED_SHA256) throw new Error('Source archive SHA-256 mismatch: ' + archiveHash);

  const listing = spawnSync('unzip', ['-Z1', archive], { cwd: repo, encoding: 'utf8' });
  if (listing.status !== 0) throw new Error('unzip is required to read the archive.');
  const entries = listing.stdout.split(/\r?\n/).filter(Boolean);
  if (entries.length !== FILE_COUNT || entries.some((entry) => !checkArchivePath(entry))) {
    throw new Error('ZIP entry count or path validation failed.');
  }

  const staging = path.join(repo, '.git', 'boardverse-import-' + process.pid);
  await mkdir(staging, { recursive: true });
  try {
    run('unzip', ['-q', archive, '-d', staging], repo, 'ZIP extraction');
    const source = path.join(staging, ROOT_NAME);
    const sourceFiles = await walk(source);
    if (sourceFiles.length !== FILE_COUNT) throw new Error('Extracted file count mismatch.');

    const allowed = new Set(ROOT_FILES);
    for (const directory of DIRS) {
      for (const file of sourceFiles) if (file.startsWith(directory + '/')) allowed.add(file);
    }
    const selected = sourceFiles.filter((file) => allowed.has(file)).sort();
    const add = [];
    const replace = [];
    const unchanged = [];
    const conflicts = [];
    const fileHashes = {};

    for (const relative of selected) {
      const from = path.join(source, relative);
      const to = path.join(repo, relative);
      fileHashes[relative] = await hashPath(from);
      try {
        const info = await lstat(to);
        if (!info.isFile()) { conflicts.push(relative); continue; }
        if (await hashPath(from) === await hashPath(to)) unchanged.push(relative);
        else if (relative === 'package.json') replace.push(relative);
        else conflicts.push(relative);
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
        add.push(relative);
      }
    }
    if (conflicts.length) throw new Error('Import aborted before file changes. Conflicting paths: ' + conflicts.join(', '));

    // The simulation writes a report under docs; create that generated-report directory in staging.
    await mkdir(path.join(source, 'docs'), { recursive: true });

    // Validate the extracted source before touching the user's working tree.
    run('npm', ['test'], source, 'npm test');
    run('npm', ['run', 'build'], source, 'npm run build');
    run('npm', ['run', 'simulate'], source, 'npm run simulate');
    run('npm', ['run', 'bench'], source, 'npm run bench');

    for (const relative of add) {
      const to = path.join(repo, relative);
      await mkdir(path.dirname(to), { recursive: true });
      await copyFile(path.join(source, relative), to);
    }
    for (const relative of replace) await copyFile(path.join(source, relative), path.join(repo, relative));

    const manifest = {
      schemaVersion: 1,
      sourceArchive: 'BoardVerse-MAX-1.2-Source.zip',
      sourceArchiveSha256: archiveHash,
      sourceArchiveBytes: archiveInfo.size,
      verifiedArchiveEntries: entries.length,
      copied: add,
      replaced: replace,
      unchanged,
      fileHashes,
      checks: { test: 'passed', build: 'passed', simulation: 'passed', benchmark: 'passed' },
      notes: ['No files are deleted.', 'Only package.json may replace different content.', 'README and docs are preserved.', 'All validation runs against the extracted source before the repository is changed.', 'No commit or push is performed.']
    };
    const manifestPath = path.join(repo, MANIFEST);
    await mkdir(path.dirname(manifestPath), { recursive: true });
    try {
      const existing = JSON.parse(await readFile(manifestPath, 'utf8'));
      if (existing.sourceArchiveSha256 !== archiveHash) throw new Error('Existing import manifest belongs to a different archive.');
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n', { flag: 'wx' });
    }
    process.stdout.write('Import passed: ' + add.length + ' new, ' + replace.length + ' replaced, ' + unchanged.length + ' already identical.\n');
    process.stdout.write('Review git diff, then commit manually on main.\n');
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
}

main().catch((error) => {
  process.stderr.write('BoardVerse import error: ' + (error.message || String(error)) + '\n');
  process.exitCode = 1;
});
