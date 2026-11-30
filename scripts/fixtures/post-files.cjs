const { mkdtempSync, mkdirSync, rmSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');

function createPostFiles(t) {
  const directory = mkdtempSync(join(tmpdir(), 'post-validation-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const writePost = (relativeDirectory, contents) => {
    const parent = join(directory, relativeDirectory);
    mkdirSync(parent, { recursive: true });
    const path = join(parent, 'post.md');
    writeFileSync(path, contents);
    return path;
  };
  return { directory, writePost };
}

module.exports = { createPostFiles };
