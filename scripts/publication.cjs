const { execFileSync } = require('node:child_process');
const { appendFileSync } = require('node:fs');
const matter = require('gray-matter');

function isPublishable(source, { validateDate = false } = {}) {
  if (source === null) return false;
  const { data } = matter(source);
  if (data.status !== 'published' || data.draft === true || !data.published_at) {
    return false;
  }
  const date = data.published_at;
  const valid = (typeof date === 'string' || date instanceof Date) &&
    !Number.isNaN(Date.parse(date));
  if (!valid && validateDate) {
    throw new Error('published_at must be a valid date');
  }
  return valid;
}

function findNewPublications(before, after, cwd = process.cwd()) {
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' });
  const initialPush = /^0+$/.test(before);
  const changes = initialPush
    ? git('ls-tree', '-r', '--name-only', '-z', after)
        .split('\0').filter(Boolean).map((path) => ['A', path])
    : (() => {
        const fields = git('diff', '--name-status', '-z', '--no-renames',
          '--diff-filter=AMT', before, after, '--').split('\0');
        const entries = [];
        for (let i = 0; i + 1 < fields.length; i += 2) {
          entries.push([fields[i], fields[i + 1]]);
        }
        return entries;
      })();

  const published = [];
  for (const [status, path] of changes) {
    const parts = path.split('/');
    if (parts.at(-1) !== 'post.md' ||
        parts.some((part) => part.startsWith('.') || ['node_modules', 'vendor'].includes(part))) {
      continue;
    }
    try {
      const current = git('show', `${after}:${path}`);
      const previous = status === 'A' ? null : git('show', `${before}:${path}`);
      if (isPublishable(current, { validateDate: true }) && !isPublishable(previous)) {
        published.push(path);
      }
    } catch (error) {
      throw new Error(`Could not check publication of ${path}: ${error.message}`, { cause: error });
    }
  }
  return published;
}

if (require.main === module) {
  const { BEFORE_SHA, GITHUB_SHA, GITHUB_OUTPUT } = process.env;
  if (!BEFORE_SHA || !GITHUB_SHA || !GITHUB_OUTPUT) {
    throw new Error('BEFORE_SHA, GITHUB_SHA and GITHUB_OUTPUT are required');
  }
  const published = findNewPublications(BEFORE_SHA, GITHUB_SHA);
  console.log(published.length ? `New publications: ${published.join(', ')}` : 'No new publications');
  appendFileSync(GITHUB_OUTPUT, `published=${published.length > 0}\n`);
}

module.exports = { findNewPublications, isPublishable };
