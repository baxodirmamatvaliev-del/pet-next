import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const exports = {};
vm.runInNewContext(ts.transpileModule(fs.readFileSync('libs/components/navigation/activeNavigation.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText, { exports });
const { desktopNavigationActive: active } = exports;

test('desktop navigation follows routes, categories, sorts and serialized catalog filters', () => {
  for (const [path, query, index] of [
    ['/', {}, -1], ['/product', {}, 0], ['/product/detail', { id: 'synthetic' }, 0],
    ['/product', { category: 'DOG' }, 0], ['/product', { category: 'CAT' }, 0],
    ['/product', { sort: 'createdAt' }, 1], ['/product', { sort: 'productSold' }, 2],
    ['/pet', {}, 3], ['/pet/detail', {}, 3], ['/cs', { tab: 'faq' }, 4],
    ['/product', { input: JSON.stringify({ page: 2, sort: 'createdAt', search: { categoryList: ['CAT'] } }) }, 1],
    ['/product', { input: JSON.stringify({ sort: 'productSold', search: {} }) }, 2],
    ['/product', { input: '{bad-json' }, 0],
    ['/product', { input: JSON.stringify({ search: { categoryList: ['DOG', 'CAT'] } }) }, 0],
    ['/account/join', {}, -1], ['/cart', {}, -1],
  ]) assert.equal(active(path, query), index, `${path} ${JSON.stringify(query)}`);
});
