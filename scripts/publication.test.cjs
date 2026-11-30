const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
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
  assert.deepEqual(publications, ['draft/post.md', 'new/post.md', 'undated/post.md']);
});

test('finds no publications when revisions are identical', (t) => {
  // Arrange
  const { cwd, after } = createPublicationHistory(t);

  // Act
  const publications = findNewPublications(after, after, cwd);

  // Assert
  assert.deepEqual(publications, []);
});

test('finds all publishable posts on an initial push', (t) => {
  // Arrange
  const { cwd, after } = createPublicationHistory(t);
  const initialRevision = '0'.repeat(40);

  // Act
  const publications = findNewPublications(initialRevision, after, cwd);

  // Assert
  assert.deepEqual(publications, [
    'draft/post.md', 'existing/post.md', 'new/post.md', 'undated/post.md',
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
