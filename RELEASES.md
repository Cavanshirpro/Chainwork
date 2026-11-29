# Chainwork releases

The release process follows the LeoMiniGames model and uses pre-1.0 Semantic Versioning (`v0.x.x`) under AGPL-3.0. CI checks every pull request and push to `main`. Releases can be published either automatically from a verified `v*` tag or manually via `workflow_dispatch` validate-and-publish workflows.

## Automated tag releases (`v*`)

1. Set the pre-1.0 SemVer version in `package.json` (`0.x.y`), update [release/release.json](release/release.json) (`tag`: `v0.x.y`), and add matching release notes in `release/notes/v0.x.y.md`.
2. Push the commit to `main` and confirm **Chainwork CI** passes.
3. Push the matching SemVer tag (`git tag v0.x.y && git push origin v0.x.y`).
4. **Release on Tag** validates tag-to-metadata parity, runs lint, unit tests, and the Vite production build, packages `Chainwork-v<version>-Web.zip`, `Chainwork-v<version>-Source.zip`, and `SHA256SUMS.txt`, and publishes the GitHub Release.

## Manual release candidate (`workflow_dispatch`)

1. Set the version in `package.json`, update [release/release.json](release/release.json), and add the matching file in `release/notes/`.
2. Push the candidate to `main` and wait for **Chainwork CI** to pass for that commit.
3. Run **Build Release Artifacts** from `main`. The workflow uploads `release-assets` and a separate `release-manifest` tied to the source SHA.
4. Run **Publish Release** from `main` in `validate` mode. Optionally supply a `build_run_id` or leave it blank to select the latest successful build for the same SHA.
5. Run **Publish Release** again in `publish` mode with the validated build run ID. An authorized account in [release/authorized_publishers.json](release/authorized_publishers.json) must start publication. Configure required reviewers on the GitHub `release` environment if a separate approval is required.

If `main` advances, build and validate a new candidate. If publication is interrupted after creating a draft, the same candidate can be retried. A draft with different provenance or an existing tag on a different commit blocks publication.

## Release files

| File | Contents |
| --- | --- |
| `Chainwork-v<version>-Web.zip` | Static production build with the license and README |
| `Chainwork-v<version>-Source.zip` | Tracked files from the exact release commit |
| `SHA256SUMS.txt` | SHA-256 checksums for the ZIPs |

```sh
sha256sum -c SHA256SUMS.txt
```

CI type-checks, runs the game-rule and i18n unit tests, and builds on Ubuntu, Windows, and macOS. Release builds repeat those checks on Ubuntu and verify the ZIP contents. Browser and device testing are outside the automated release checks.

## v0.1.0

[Release notes](release/notes/v0.1.0.md)
