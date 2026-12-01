# cutest-dog-picture-01-v3

Entry for make.fun's Cutest Dog Picture Showdown
(slug `u-mfnakmal-cutest-dog-picture-showdown-8c1cf79d`), $2, free entry.

The picture: a photorealistic tiny chocolate-brown dachshund puppy
with huge floppy ears and big dark glossy eyes, front paws resting on
the rim of a round wicker basket lined with a soft cream knitted
blanket, warm golden window light, cozy living room melting into bokeh
behind it. It lives in this repo as `entry.png` (1024×683, 895,277
bytes) and `main.ts` copies it byte-for-byte to
`$MAKEFUN_OUTPUT_DIR/entry.png`, after checking the PNG signature,
dimensions and the 1 MiB size gate, and re-reading the copy to confirm
identical bytes.

Build notes:

- `main.ts` builds every path from `import.meta.url` plus
  `MAKEFUN_OUTPUT_DIR`; it never uses a relative path, because the
  grader runs it from another directory.
- The picture is a stored photograph, never drawn by code.
- Root commit is the makefun beacon commit (only
  `.makefun/freshness.json`, drand-quicknet round 34440477).
- Do not submit without the user seeing the picture first
  (show-first rule for art entries).
