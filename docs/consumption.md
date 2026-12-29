# Consume a pinned local package

Use a built package archive to install Agentic Design without requiring a sibling checkout in the consuming project. The project is currently private and has no public npm release. This is a local artifact workflow, not an npm registry publication or an official release.

## Build the archive

Use Node.js 22.18 or newer and below 26, npm, and an isolated checkout of a known commit. From that checkout:

```sh
npm ci
npm pack
```

`npm pack` runs `prepack`, which builds the TypeScript exports and generated layout CSS. It produces a file such as `agentic-design-0.1.0.tgz` in the current directory and reports the actual filename. The archive includes built `dist` output, runtime source, public documentation, the package metadata and license. Planning, research, agent evaluation artifacts, tests and development dependencies are excluded. The build checkout still needs its development dependencies; consumers of the archive do not need to build this repository.

Record the full commit hash, package version, clean or dirty checkout state, and an archive hash beside the artifact. A dirty checkout can contain uncommitted changes even if the package version is unchanged; prefer a clean checkout and inspect `git status --short` and `npm pack --dry-run` before sharing. Check the contents for project-specific or private material. The same version label is not a unique source identity, and a lockfile does not prove a dirty checkout matches a commit.

## Install in the consumer

Copy the archive to a controlled location available to the consumer, for example `vendor/`, and from the application root run:

```sh
npm install ./vendor/agentic-design-0.1.0.tgz
```

Use the filename actually produced. Commit the consumer's manifest and lockfile, and make the archive available at that path in fresh checkouts or through the team's artifact storage. A lockfile alone cannot recover a missing local archive. Install the selected framework and any required optional peer dependencies in the consumer. For example, React components need compatible React, while `agentic-design/virtualized` additionally needs its documented optional peers. The package's ordinary runtime dependencies still install through npm; the archive is not an offline dependency bundle.

Verify the actual imports and a production build in a fresh consumer environment. For example, after installing React, import `FoundationProvider` from `agentic-design/react` and the needed components or CSS from their documented exports. Run the consuming project's build and integration checks. Keep token snapshots and the artifact identity together in the consumer's maintained notes, and review updates before replacing the archive.

## Other setup and limitations

A local workspace or `npm install ../agentic-design` is convenient during development but depends on that path and its built files. An archive is a snapshot; rebuilding from different uncommitted content can produce a different archive with the same version. Publishing a versioned registry package, automated release provenance, integrity signing and stable compatibility guarantees are not implemented. Use an organization-approved artifact store if the archive must be shared, and follow its access and retention rules.
