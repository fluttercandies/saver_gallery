import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

/**
 * Host-only tests for HarmonyOS getFileName / getFileSuffix.
 * No Harmony device required.
 */

function loadFileNameUtil() {
  const dir = path.dirname(fileURLToPath(import.meta.url));
  const srcPath = path.join(dir, '../ohos/src/main/ets/components/plugin/utils/FileNameUtil.ts');
  const source = fs.readFileSync(srcPath, 'utf8');
  const stripped = source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')
    .replace(/export default class FileNameUtil/, 'class FileNameUtil')
    .replace(/export class FileNameUtil/, 'class FileNameUtil')
    .replace(/export default FileNameUtil/, '')
    .replace(/:\s*string/g, '');
  const context = { FileNameUtil: undefined };
  vm.runInNewContext(`${stripped}\nthis.FileNameUtil = FileNameUtil;`, context);
  return context.FileNameUtil;
}

const FileNameUtil = loadFileNameUtil();

describe('getFileName', () => {
  it('keeps the full basename for a.b.c.jpg', () => {
    assert.equal(FileNameUtil.getFileName('a.b.c.jpg'), 'a.b.c');
  });

  it('keeps the full basename for apple.P10729-155410.jpg', () => {
    assert.equal(FileNameUtil.getFileName('apple.P10729-155410.jpg'), 'apple.P10729-155410');
  });

  it('returns the stem for foo.jpg', () => {
    assert.equal(FileNameUtil.getFileName('foo.jpg'), 'foo');
  });

  it('returns empty when there is no extension', () => {
    assert.equal(FileNameUtil.getFileName('foo'), '');
  });

  it('returns everything before the last dot for a DLP file', () => {
    assert.equal(FileNameUtil.getFileName('secret.jpg.dlp'), 'secret.jpg');
    assert.equal(FileNameUtil.getFileName('secret.DLP'), 'secret');
  });
});

describe('getFileSuffix', () => {
  it('uses the last segment for a.b.c.jpg', () => {
    assert.equal(FileNameUtil.getFileSuffix('a.b.c.jpg'), 'JPG');
  });

  it('uses the last segment for apple.P10729-155410.jpg', () => {
    assert.equal(FileNameUtil.getFileSuffix('apple.P10729-155410.jpg'), 'JPG');
  });

  it('returns JPG for foo.jpg', () => {
    assert.equal(FileNameUtil.getFileSuffix('foo.jpg'), 'JPG');
  });

  it('returns empty when there is no extension', () => {
    assert.equal(FileNameUtil.getFileSuffix('foo'), '');
  });

  it('unwraps *.ext.DLP to the inner suffix', () => {
    assert.equal(FileNameUtil.getFileSuffix('secret.jpg.dlp'), 'JPG');
    assert.equal(FileNameUtil.getFileSuffix('secret.jpg.DLP'), 'JPG');
  });

  it('returns empty for a name that is only *.DLP', () => {
    assert.equal(FileNameUtil.getFileSuffix('secret.dlp'), '');
    assert.equal(FileNameUtil.getFileSuffix('secret.DLP'), '');
  });
});
