# Consumer compatibility checks

**Status:** The repository is a private `0.1.0` prototype, not a published versioned package. The check below installs a local archive into a temporary consumer. It does not publish packages or establish a support matrix.

## Run the available check

From the repository root, install the project's dependencies, then run:

```sh
npm run build
npm run check:consumer
```

The script packs the current built files without lifecycle scripts, creates an isolated temporary npm project, installs the archive and a React/TypeScript profile **offline** from the local npm cache, and checks strict TypeScript imports, React server rendering, and the CSS export. It prints actual installed versions and removes the temporary project. An unavailable cached package or failed check is a failure, not a successful compatibility result. The archive uses the working tree and built output; record the source revision, dirty state and dependency identity in any report. Run `npm run build` again after source changes.

To compare a previous local archive with the current archive in the same consumer, run:

```sh
npm run check:consumer -- --from /absolute/path/to/previous.tgz
```

The script runs the same fixture before and after the upgrade, failing if either phase fails. A passing result means only this fixture and local profile worked; it does not prove all APIs, data migrations, supported runtimes, browsers, or real consumer upgrades. Use trusted archives, pin dependency versions and lockfiles in real products, and run application-specific behavior and accessibility checks. The script does not remove or modify the supplied archive.

## Before publishing a release

Choose public package names and a release/version policy, publish actual target and peer-dependency ranges backed by clean-install and upgrade evidence, and maintain migration notes for breaking API, token, behavior and browser changes. Test prior supported releases to the candidate with the same representative consumer, plus failure and recovery paths where state or data migrations are involved. Include runtime, dependency, package, platform and lockfile identities in results. Mark untested combinations as unknown. Do not claim a package is public, compatible or upgrade-safe merely because a local archive installs.
