# Verified catalog publishing

Imagine a library website that publishes a list of new books. Visitors should keep seeing the current list while an editor prepares a replacement. Two things can go wrong. A replacement can arrive with damaged contents, or an editor can try to publish a draft after someone else has already published a newer version.

This small JavaScript program shows how to handle both cases. In the demo, the catalog is a short text string so you can focus on the publishing rules.

## Follow one update

1. **Start with a published version.** Readers see “catalog revision one,” and the archive's generation number is 0.
2. **Prepare a candidate.** The program copies the new bytes and computes their SHA-256 checksum. A checksum is a short fingerprint of the contents. If it differs from the expected fingerprint, preparation stops and the current catalog stays available.
3. **Remember the starting generation.** The candidate records that generation 0 was current when it was prepared. Visitors still see the original catalog.
4. **Publish.** If the generation is still 0, the archive replaces the published bytes and increments the generation to 1.
5. **Reject a competing draft.** A second editor who prepared a candidate at generation 0 can no longer publish it. The editor must review the newer version and prepare another candidate.

| Situation | What the archive does |
| --- | --- |
| Candidate checksum differs from the expected value | Rejects the candidate before it can be published |
| Two candidates were prepared from the same version | Accepts the first publish and rejects the second as stale |
| The same publish is attempted twice | Rejects the repeat because the generation already advanced |
| The caller modifies a buffer after preparing or reading | Keeps the archive's own copy intact |

## Run it locally

Install Node.js 18 or later. Clone the repository and run the file from the project directory.

```sh
git clone https://github.com/mykytasch/verified-catalog-publish.git
cd verified-catalog-publish
node catalog.cjs
```

The example uses Node.js built-ins, so there is no dependency installation step. If all assertions pass, the program prints a line beginning with `PASS:`. If an assertion fails, Node.js reports the failure and exits with an error.

## Read the code

- `sha256(bytes)` computes a hex fingerprint of the supplied bytes.
- `createArchive(initial)` creates an archive with a published copy and a generation counter.
- `read()` returns the generation and a fresh copy of the active bytes. In JavaScript, a `Buffer` holds bytes that can be changed. Returning a copy prevents the reader from changing the archive by accident.
- `prepare(bytes, expectedHash)` copies and checks the candidate. It returns a function you can call later to publish that exact copy.
- The returned function checks the generation again before replacing the active bytes. The counter increments only after an update is accepted.

The assertions at the bottom of [catalog.cjs](catalog.cjs) walk through the flow. Try changing the expected checksum for the valid candidate to see where preparation stops.

## Where the example stops

The archive lives in memory inside one Node.js process. Restarting the process resets it. A service shared by several processes would need durable storage and a transaction or an atomic conditional update so the generation check and the write happen together.

The expected checksum needs to come from a trusted source. If someone can replace both a file and its expected checksum, comparing them alone cannot establish who supplied the file.
