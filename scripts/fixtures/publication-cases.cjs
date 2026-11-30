const post = (metadata) => `---\n${metadata}\n---\nArticle\n`;
const invalidDateMetadata = 'status: published\npublished_at: invalid';

const publicationCases = [
  { name: 'missing source', source: null, expected: false },
  { name: 'draft status', source: post('status: draft\npublished_at: 2026-12-01'), expected: false },
  { name: 'null date', source: post('status: published\npublished_at: null'), expected: false },
  { name: 'explicit draft', source: post('status: published\ndraft: true\npublished_at: 2026-12-01'), expected: false },
  { name: 'quoted date', source: post('status: published\npublished_at: "2026.12.01"'), expected: true },
  { name: 'YAML date', source: post('status: published\npublished_at: 2026-12-01'), expected: true },
  { name: 'numeric date', source: post('status: published\npublished_at: 12345'), expected: false },
  { name: 'invalid date', source: post(invalidDateMetadata), expected: false },
];

module.exports = { post, publicationCases, invalidDateMetadata };
