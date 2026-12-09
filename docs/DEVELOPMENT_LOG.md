
### Entry 58 - 0.76.49: React to Preact, 129 kB off the boot chunk

BL-096. The boot chunk was 775.79 kB against a 600 kB contract - over by 184.79 kB, not the 79 kB in
ARCHITECTURE.md, because the art pass added about 88 kB of species code after that measurement.

Weight: creature art 201 kB, React runtime 137 kB, zones 47, store 45, dex prose 31, north 24,
interiors 24, menu 22, map 20, acts 48, everything else ~145.

There was no dead code to remove: of 323 art functions, only six are not called by name and all six
are reached through the body-plan map. So the one safe big lever was the React runtime: six APIs, no
portals, no Suspense, no lazy, so React 18 is aliased to Preact 11 through `preact/compat`. Boot
chunk 775.79 to 646.25 kB (gzip -38.95 kB), startup 357 to 343 ms.

The contract is still over by 46.25 kB. Cutting content or lazy-loading art would meet the number by
trading something the player pays for, so it is a decision for the owner, written into HANDOFF.
