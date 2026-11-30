const post = (metadata) => `---\n${metadata}\n---\nArticle\n`;

const dateCases = [
  ['ordinary date', '2026.12.01', true],
  ['leap day', '2024.02.29', true],
  ['century leap day', '2000.02.29', true],
  ['non-leap day', '2023.02.29', false],
  ['non-leap century', '1900.02.29', false],
  ['invalid day', '2026.04.31', false],
  ['zero day', '2026.01.00', false],
  ['zero month', '2026.00.01', false],
  ['invalid month', '2026.13.01', false],
  ['year zero', '0000.01.01', false],
  ['ISO date', '2026-12-01', false],
  ['short month', '2026.2.01', false],
  ['short day', '2026.02.1', false],
  ['extra characters', '2026.12.01 extra', false],
  ['number', 20261201, false],
];

const metadataCases = [
  ['dated draft', 'status: draft\npublished_at: "2026.12.01"', []],
  ['undated draft', 'status: draft\npublished_at: null', []],
  ['published', 'status: published\npublished_at: "2026.12.01"', []],
  ['invalid status', 'status: review\npublished_at: null', ['status must be draft or published']],
  ['missing status', 'published_at: null', ['status must be draft or published']],
  ['missing date', 'status: draft', ['published_at is required']],
  ['undated published', 'status: published\npublished_at: null', ['published_at cannot be null for a published article']],
  ['invalid date', 'status: published\npublished_at: "2026.02.30"', ['published_at must be a valid date in yyyy.MM.dd format']],
  ['YAML date object', 'status: draft\npublished_at: 2026-12-01', ['published_at must be a valid date in yyyy.MM.dd format']],
];

module.exports = { post, dateCases, metadataCases };
