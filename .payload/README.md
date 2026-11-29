# 0.76.3 release archive

Temporary staging area for the v0.76.3 release candidate. `chunk-*` are
MIME-wrapped base64 pieces of one xz archive holding the release tree; the
one-shot applier workflow joins them, verifies every hash, installs the tree,
regenerates the thirteen ambient beds and commits the result. The applier
deletes this directory and itself in that commit.
