const assert = require('node:assert/strict');
const { execFileSync, spawnSync } = require('node:child_process');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const test = require('node:test');
const { findNewPublications, isPublishable } = require('./publication.cjs');
const { post, publicationCases, invalidDateMetadata } = require('./fixtures/publication-cases.cjs');
const { createPublicationHistory } = require('./fixtures/publication-history.cjs');

for (const { name, source, expected } of publicationCases) {
  test(`publication eligibility: ${name}`, () => {
    // Arrange
    const article = source;

    // Act
    const result = isPublishable(article);

    // Assert
    assert.equal(result, expected);
  });
}

test('rejects invalid publication dates when validation is requested', () => {
  // Arrange
  const article = post(invalidDateMetadata);

  // Act
  const validate = () => isPublishable(article, { validateDate: true });

  // Assert
  assert.throws(validate, /published_at must be a valid date/);
});

test('compares complete pushed revisions and ignores already published posts', (t) => {
  // Arrange
  const { cwd, before, after } = createPublicationHistory(t);

  // Act
  const publications = findNewPublications(before, after, cwd);

  // Assert
  assert.deepEqual(publications, [
    'draft/post.md', 'nested/article/post.md', 'new/post.md', 'undated/post.md',
  ]);
});

test('finds no publications when revisions are identical', (t) => {
  // Arrange
  const { cwd, after } = createPublicationHistory(t);

  // Act
  const publications = findNewPublications(after, after, cwd);

  // Assert
  assert.deepEqual(publications, []);
});

for (const [description, predicate] of [
  ['starts with zero', (sha) => sha.startsWith('0') && !sha.endsWith('0')],
  ['ends with zero', (sha) => sha.endsWith('0') && !sha.startsWith('0')],
]) {
  test(`treats a nonzero previous revision that ${description} as an existing revision`, (t) => {
    // Arrange
    const { cwd, after, revisionWithSameTree } = createPublicationHistory(t);
    const before = revisionWithSameTree(predicate);

    // Act
    const publications = findNewPublications(before, after, cwd);

    // Assert
    assert.deepEqual(publications, []);
  });
}

test('finds all publishable posts on an initial push', (t) => {
  // Arrange
  const { cwd, after } = createPublicationHistory(t);
  const initialRevision = '0'.repeat(40);

  // Act
  const publications = findNewPublications(initialRevision, after, cwd);

  // Assert
  assert.deepEqual(publications, [
    'draft/post.md', 'existing/post.md', 'nested/article/post.md', 'new/post.md',
    'undated/post.md',
  ]);
});

test('writes a positive workflow output for new publications', (t) => {
  // Arrange
  const { cwd, before, after } = createPublicationHistory(t);
  const output = join(cwd, 'github-output');

  // Act
  execFileSync(process.execPath, [join(__dirname, 'publication.cjs')], {
    cwd,
    env: { ...process.env, BEFORE_SHA: before, GITHUB_SHA: after, GITHUB_OUTPUT: output },
  });
  const result = readFileSync(output, 'utf8');

  // Assert
  assert.equal(result, 'published=true\n');
});

test('writes a negative workflow output when no article is newly published', (t) => {
  // Arrange
  const { cwd, after } = createPublicationHistory(t);
  const output = join(cwd, 'github-output');

  // Act
  execFileSync(process.execPath, [join(__dirname, 'publication.cjs')], {
    cwd,
    env: { ...process.env, BEFORE_SHA: after, GITHUB_SHA: after, GITHUB_OUTPUT: output },
  });
  const result = readFileSync(output, 'utf8');

  // Assert
  assert.equal(result, 'published=false\n');
});

test('logs the paths of newly published articles', (t) => {
  // Arrange
  const { cwd, before, after } = createPublicationHistory(t);
  const output = join(cwd, 'github-output');

  // Act
  const stdout = execFileSync(process.execPath, [join(__dirname, 'publication.cjs')], {
    cwd,
    env: { ...process.env, BEFORE_SHA: before, GITHUB_SHA: after, GITHUB_OUTPUT: output },
    encoding: 'utf8',
  });

  // Assert
  assert.equal(stdout, 'New publications: draft/post.md, nested/article/post.md, new/post.md, undated/post.md\n');
});

test('logs when no article is newly published', (t) => {
  // Arrange
  const { cwd, after } = createPublicationHistory(t);
  const output = join(cwd, 'github-output');

  // Act
  const stdout = execFileSync(process.execPath, [join(__dirname, 'publication.cjs')], {
    cwd,
    env: { ...process.env, BEFORE_SHA: after, GITHUB_SHA: after, GITHUB_OUTPUT: output },
    encoding: 'utf8',
  });

  // Assert
  assert.equal(stdout, 'No new publications\n');
});

for (const missing of ['BEFORE_SHA', 'GITHUB_SHA', 'GITHUB_OUTPUT']) {
  test(`reports missing ${missing} environment variable`, () => {
    // Arrange
    const env = { ...process.env, BEFORE_SHA: 'before', GITHUB_SHA: 'after', GITHUB_OUTPUT: 'output' };
    delete env[missing];

    // Act
    const result = spawnSync(process.execPath, [join(__dirname, 'publication.cjs')], {
      env, encoding: 'utf8',
    });

    // Assert
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /^Error: BEFORE_SHA, GITHUB_SHA and GITHUB_OUTPUT are required$/m);
  });
}

test('reports the path of a post with an invalid date', (t) => {
  // Arrange
  const { cwd, after, writePost, commit } = createPublicationHistory(t);
  writePost('new', invalidDateMetadata);
  const invalid = commit('invalid date');

  // Act
  const findPublications = () => findNewPublications(after, invalid, cwd);

  // Assert
  assert.throws(findPublications, /new\/post.md.*valid date/);
});

test('retains the original publication error as its cause', (t) => {
  // Arrange
  const { cwd, after, writePost, commit } = createPublicationHistory(t);
  writePost('new', invalidDateMetadata);
  const invalid = commit('invalid date');

  // Act
  const findPublications = () => findNewPublications(after, invalid, cwd);

  // Assert
  assert.throws(findPublications, (error) =>
    error.cause instanceof Error && error.cause.message === 'published_at must be a valid date',
  );
});
