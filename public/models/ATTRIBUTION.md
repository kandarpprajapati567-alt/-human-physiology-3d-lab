# Anatomical model attribution

BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International.

- Dataset: BodyParts3D 4.0.
- Official archive: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html
- Official licence: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html
- Licence: Creative Commons Attribution 4.0 International (CC BY 4.0).
- Original research: Mitsuhashi et al., “BodyParts3D: 3D structure database for anatomical concepts”, Nucleic Acids Research 37 (2009), D782–D785. https://doi.org/10.1093/nar/gkn613
- Runtime asset SHA-256: b80a727d022a4ab07ccfcf15caccc228eaccb6d69ec0e72923324946ac35a946
- Runtime asset size: 2,524,400 bytes.
- Supplemental source archive: `partof_BP3D_4.0_obj_99.zip` (PART-OF tree), from the same official archive.
- Supplemental runtime asset: `heart-components.glb` (1,021,668 bytes).
- Supplemental asset SHA-256: `96edcc18366fddbe1a542470b7726dcfcaf5a05d2b982c532e48b531f68634e8`.

The base heart model is derived from the BodyParts3D 4.0 IS-A OBJ archive (polygon reduction rate 99%). The supplemental mesh set is derived from the BodyParts3D 4.0 PART-OF OBJ archive and the official PART-OF element mapping table. It adds individual tricuspid, mitral, aortic and pulmonary valve leaflets/cusps; four papillary muscle groups; and selected proximal segments of the inferior vena cava and four pulmonary veins.

The supplemental OBJ meshes were triangulated and converted to GLB. They were aligned to the existing heart coordinate system using the shared right-atrial source mesh as a calibration reference. The applied transform is: `x' = 0.02x - 0.430876`, `y' = 0.02z - 24.9128`, `z' = -0.02y - 2.264499`. Display colors for supplemental meshes are illustrative tissue colors; the original base-heart material colors remain unchanged.

Only proximal venous segments are included to preserve a useful heart-scale view. The full vena cava and pulmonary venous trees are not represented. The dataset files do not provide separately selectable interatrial/interventricular septa or chordae tendineae in this supplemental selection.

The source dataset's licence page is the governing source for the CC BY 4.0 grant. The dataset may contain missing or incorrect anatomical representations; this asset is an educational reference, not a clinical model. DBCLS does not endorse Anatomica.

When redistributing the model or images derived from it, preserve this attribution, link to CC BY 4.0, and describe modifications. The MIT licence of application code does not relicense this model asset.
