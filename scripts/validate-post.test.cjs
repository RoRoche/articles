const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { join } = require('node:path');
const test = require('node:test');
const { isValidDate, validatePost } = require('./validate-post.cjs');
const { post, dateCases, metadataCases } = require('./fixtures/post-metadata.cjs');
const { createPostFiles } = require('./fixtures/post-files.cjs');

for (const [name, value, expected] of dateCases) {
  test(`calendar date: ${name}`, () => {
    // Arrange
    const date = value;

    // Act
    const result = isValidDate(date);

    // Assert
    assert.equal(result, expected);
  });
}

for (const [name, metadata, expected] of metadataCases) {
  test(`post metadata: ${name}`, () => {
    // Arrange
    const source = post(metadata);

    // Act
    const errors = validatePost(source);

    // Assert
    assert.deepEqual(errors, expected);
  });
}

test('reports invalid metadata with its filename and a failing exit code', (t) => {
  // Arrange
  const { writePost } = createPostFiles(t);
  const path = writePost('.', post('status: review\npublished_at: null'));

  // Act
  const result = spawnSync(process.execPath, [join(__dirname, 'validate-post.cjs'), path], {
    encoding: 'utf8',
  });

  // Assert
  assert.equal(result.status, 1);
  assert.match(result.stderr, /post\.md: status must be draft or published/);
});

test('reports invalid YAML rather than silently accepting it', (t) => {
  // Arrange
  const { writePost } = createPostFiles(t);
  const path = writePost('.', post('status: ['));

  // Act
  const result = spawnSync(process.execPath, [join(__dirname, 'validate-post.cjs'), path], {
    encoding: 'utf8',
  });

  // Assert
  assert.equal(result.status, 1);
  assert.match(result.stderr, /post\.md:/);
});

test('discovers nested posts while ignoring generated and hidden directories', (t) => {
  // Arrange
  const { directory, writePost } = createPostFiles(t);
  writePost('nested/article', post('status: review\npublished_at: null'));
  writePost('.hidden', post('status: review\npublished_at: null'));
  writePost('node_modules', post('status: review\npublished_at: null'));
  writePost('vendor', post('status: review\npublished_at: null'));
  writePost('reports', post('status: review\npublished_at: null'));

  // Act
  const result = spawnSync(process.execPath, [join(__dirname, 'validate-post.cjs')], {
    cwd: directory, encoding: 'utf8',
  });

  // Assert
  assert.equal(result.status, 1);
  assert.match(result.stderr, /nested\/article\/post\.md: status must be draft or published/);
  assert.equal(result.stderr.trim().split('\n').length, 1);
});
