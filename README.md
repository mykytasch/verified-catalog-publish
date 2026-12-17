# Verified catalog publishing

Hi! In this repository, I’ll walk you through how the demo works and explain what makes it useful.

Imagine two editors preparing updates to a library’s online catalog. Visitors should keep seeing the current catalog while each editor checks their draft. The demo uses a SHA-256 checksum, a fingerprint of the draft’s contents, to check that the bytes match what the editor expected. A failed check leaves the published catalog in place.

The part I wanted to show is what happens when both drafts pass that check. Each draft remembers which version was current when it was prepared. The first editor can publish. When the second editor tries to publish from the same starting version, the program rejects the update instead of overwriting the first editor’s work. Everything runs in memory, so you can follow the example in one file.

## Run the demo

With Node.js 18 or later, run this from the repository directory.

```sh
node catalog.cjs
```

## Examples from the code

First, prepare a replacement. Calling `prepare` checks the contents and returns a function that publishes the replacement later.

```js
const archive = createArchive('catalog revision one');
const next = Buffer.from('catalog revision two');
const publish = archive.prepare(next, sha256(next));

assert.equal(archive.read().bytes.toString(), 'catalog revision one');
assert.equal(publish(), 1);
assert.equal(archive.read().bytes.toString(), 'catalog revision two');
```

Now prepare two drafts against the same starting version. Once the first draft is published, the second is stale.

```js
const archive = createArchive('original catalog');
const first = Buffer.from('first draft');
const second = Buffer.from('second draft');

const publishFirst = archive.prepare(first, sha256(first));
const publishSecond = archive.prepare(second, sha256(second));

publishFirst();
assert.throws(publishSecond, /Stale preview/);
assert.equal(archive.read().bytes.toString(), 'first draft');
```

See [catalog.cjs](catalog.cjs) for the full program and its checks.
