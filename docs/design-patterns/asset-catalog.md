# Asset catalog

**Status:** Draft guidance for consumer-owned scene, character, image, sound, or other asset catalogs. No asset registry, rights clearance service, or schema validator is shipped.

Give every asset a stable internal ID, localized display name and category, and a reference to its preview or an accessible text alternative. Describe applicable capabilities, such as animation or editable properties, using explicit values that match the actual implementation; do not infer animation from a filename or preview. Specify availability, fallback, supported formats and versions when relevant. Treat a preview as decorative when adjacent text already names the same choice.

Record the source, creator or rights holder when known, license or permission reference, required attribution, modifications and retrieval or version identity. Unknown provenance is **unknown**, not permission. Before redistribution or use, review the applicable rights and any trademark or likeness restrictions with the appropriate owner; a matching name or visual style does not establish authorization. Treat asset metadata as untrusted input and avoid automatically fetching or executing asset-provided code.

Consumers can choose their own serializable format. This is an illustrative record, not a supplied schema:

```json
{
  "id": "sample-tree",
  "name": "Tree",
  "category": "plants",
  "preview": "assets/tree.svg",
  "capabilities": { "animated": false },
  "provenance": { "source": "project artwork", "creator": "record the creator", "license": "record the license or permission", "attribution": "record requirements or none" }
}
```

Validate identity uniqueness, localized labels, valid references, capabilities, provenance completeness and actual rendering before release. Version or deprecate IDs deliberately so saved scenes remain interpretable. Test categories, keyboard operation and empty states using the [scene editor](scene-editor.md), and use the [child-friendly guidance](child-friendly.md) where relevant.
