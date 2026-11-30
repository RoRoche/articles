const { execFileSync } = require('node:child_process');
const { mkdtempSync, mkdirSync, rmSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { post } = require('./publication-cases.cjs');

function createPublicationHistory(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'article-publication-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
  const writePost = (name, metadata) => {
    const directory = join(cwd, name);
    mkdirSync(directory, { recursive: true });
    writeFileSync(join(directory, 'post.md'), post(metadata));
  };
  const commit = (message) => {
    git('add', '-A');
    git('-c', 'user.name=Test', '-c', 'user.email=test@example.com', 'commit', '-qm', message);
    return git('rev-parse', 'HEAD');
  };

  git('init', '-q');
  writePost('draft', 'status: draft\npublished_at: null');
  writePost('undated', 'status: published\npublished_at: null');
  writePost('existing', 'status: published\npublished_at: 2026-10-01');
  const before = commit('initial');

  writePost('draft', 'status: published\npublished_at: 2026-12-01');
  writePost('existing', 'status: published\npublished_at: 2026-10-02');
  commit('publish and edit');
  writePost('undated', 'status: published\npublished_at: 2026-12-02');
  writePost('new', 'status: published\npublished_at: 2026-12-03');
  writePost('.hidden', 'status: published\npublished_at: 2026-12-03');
  const after = commit('add date and new post');

  return { cwd, writePost, commit, before, after };
}

module.exports = { createPublicationHistory };
