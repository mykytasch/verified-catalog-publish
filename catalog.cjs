'use strict';
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');

const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

function createArchive(initial) {
  let active = Buffer.from(initial);
  let generation = 0;

  return {
    read: () => ({ bytes: Buffer.from(active), generation }),
    prepare(bytes, expectedHash) {
      const copy = Buffer.from(bytes);
      if (sha256(copy) !== expectedHash) throw new Error('Checksum mismatch');
      const observedGeneration = generation;

      return () => {
        if (generation !== observedGeneration) throw new Error('Stale preview');
        active = copy;
        return ++generation;
      };
    }
  };
}

const archive = createArchive('catalog revision one');
const next = Buffer.from('catalog revision two');
const publish = archive.prepare(next, sha256(next));
const competing = archive.prepare(Buffer.from('another draft'), sha256('another draft'));

assert.equal(archive.read().bytes.toString(), 'catalog revision one');
assert.throws(() => archive.prepare(next, sha256('corrupt')), /Checksum mismatch/);
next.fill(0);
assert.equal(publish(), 1);
assert.throws(competing, /Stale preview/);
assert.throws(publish, /Stale preview/);
assert.equal(archive.read().bytes.toString(), 'catalog revision two');
archive.read().bytes.fill(0);
assert.equal(archive.read().bytes.toString(), 'catalog revision two');
console.log('PASS: preview isolation, checksum rejection, stale publish rejection and buffer isolation');
'use strict';
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');

const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

function createArchive(initial) {
  let active = Buffer.from(initial);
  let generation = 0;

  return {
    read: () => ({ bytes: Buffer.from(active), generation }),
    prepare(bytes, expectedHash) {
      const copy = Buffer.from(bytes);
      if (sha256(copy) !== expectedHash) throw new Error('Checksum mismatch');
      const observedGeneration = generation;

      return () => {
        if (generation !== observedGeneration) throw new Error('Stale preview');
        active = copy;
        return ++generation;
      };
    }
  };
}

const archive = createArchive('catalog revision one');
const next = Buffer.from('catalog revision two');
const publish = archive.prepare(next, sha256(next));
const competing = archive.prepare(Buffer.from('another draft'), sha256('another draft'));

assert.equal(archive.read().bytes.toString(), 'catalog revision one');
assert.throws(() => archive.prepare(next, sha256('corrupt')), /Checksum mismatch/);
next.fill(0);
assert.equal(publish(), 1);
assert.throws(competing, /Stale preview/);
assert.throws(publish, /Stale preview/);
assert.equal(archive.read().bytes.toString(), 'catalog revision two');
archive.read().bytes.fill(0);
assert.equal(archive.read().bytes.toString(), 'catalog revision two');
console.log('PASS: preview isolation, checksum rejection, stale publish rejection and buffer isolation');
