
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

### Entry 59 - 0.76.50: the ten-species method pass

The owner's words were "they feel like AI pixel monsters". Correct, and it was a method problem:
every species was assembled from a plate, a spike, a cap, a glowing seam and a wedge jaw, so all 151
read as one toy in different colours. More material rules cannot fix that.

The method now starts with a real animal. Spriglet is a squirrel sitting up, Emberling a badger cub
with its nose in the ash, Finlet a minnow, Coilit a grass snake, Mossip a toad, Pebblit a tortoise,
Fluffin a sparrow, Bubblit a seal pup, Snowlet an arctic hare, Shadeling a cat in a doorway's shadow.
Each gets one closed body, a head with the eye where that animal's eye sits, feet on the ground line,
and two ink tones checked at 1x.

Ten of 151 are done. Emberling, Bubblit, Spriglet and Shadeling still read weakly - written up in
docs/releases/0.76.50.md rather than talked up. Dup holds at 0.872 worst, none of the ten in the top
eleven pairs.
