import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findCustomers } from '../shared/match.js';

const customers = [
  { id: 1, name: 'Ramesh Sharma', aliases: ['Sharma ji'] },
  { id: 2, name: 'Ramesh Verma', aliases: ['Verma ji'] },
  { id: 3, name: 'Sunita Patil', aliases: ['Sunita tai', 'Patil aunty'] },
  { id: 4, name: 'Murugan', aliases: ['Murugan anna'] },
  { id: 5, name: 'Imran Khan', aliases: ['Imran bhai'] },
];
const ids = q => findCustomers(q, customers).map(c => c.id).sort();

test('first name shared by two customers is ambiguous', () => assert.deepEqual(ids('Ramesh ji'), [1, 2]));
test('full name picks one', () => assert.deepEqual(ids('Ramesh Sharma'), [1]));
test('alias with suffix', () => assert.deepEqual(ids('Sharma ji'), [1]));
test('nickname alias', () => assert.deepEqual(ids('Patil aunty'), [3]));
test('Devanagari name', () => assert.deepEqual(ids('इमरान भाई'), [5]));
test('spelling slip', () => assert.deepEqual(ids('Sunitha'), [3]));
test('ASR spelling', () => assert.deepEqual(ids('Murugn'), [4]));
test('unknown name', () => assert.deepEqual(ids('Pappu'), []));
test('empty query', () => assert.deepEqual(ids(''), []));
test('aliases stored as JSON string', () => {
  assert.equal(findCustomers('Imran', [{ id: 9, name: 'Imran Khan', aliases: '["Imran bhai"]' }]).length, 1);
});
