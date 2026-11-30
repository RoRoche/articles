const { readdirSync, readFileSync } = require('node:fs');
const { join } = require('node:path');
const matter = require('gray-matter');

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}\.\d{2}\.\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('.').map(Number);
  if (year === 0 || month < 1 || month > 12) return false;
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return day >= 1 && day <= daysInMonth[month - 1];
}

function validatePost(source) {
  const { data } = matter(source);
  const errors = [];
  if (data.status !== 'draft' && data.status !== 'published') {
    errors.push('status must be draft or published');
  }
  if (!Object.hasOwn(data, 'published_at')) {
    errors.push('published_at is required');
  } else if (data.published_at !== null && !isValidDate(data.published_at)) {
    errors.push('published_at must be a valid date in yyyy.MM.dd format');
  } else if (data.published_at === null && data.status === 'published') {
    errors.push('published_at cannot be null for a published article');
  }
  return errors;
}

function findPosts(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name.startsWith('.') || ['node_modules', 'vendor', 'reports'].includes(entry.name)) return [];
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return findPosts(path);
    return entry.isFile() && entry.name === 'post.md' ? [path] : [];
  });
}

function main(paths) {
  let failed = false;
  for (const path of paths.length ? paths : findPosts('.')) {
    try {
      const errors = validatePost(readFileSync(path, 'utf8'));
      for (const error of errors) console.error(`${path}: ${error}`);
      if (errors.length) failed = true;
    } catch (error) {
      console.error(`${path}: ${error.message}`);
      failed = true;
    }
  }
  if (failed) process.exitCode = 1;
}

if (require.main === module) main(process.argv.slice(2));

module.exports = { isValidDate, validatePost };
