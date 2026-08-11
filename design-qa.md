# Design QA — TOONHUB Home

final result: passed

## Revision 4 acceptance

- The second character click and the former full-gallery state have been removed. Focus mode now has one exit only: `BACK` or Escape.
- Every curved focus card contains one four-character Chinese personality phrase and no supporting paragraph.
- The page now continues below the selector into five full-viewport character monuments.
- The lower sequence uses one deliberate theme switch: pale editorial selector to a pure-black type-led character story based on the supplied ThoughtLab reference.
- GSAP ScrollTrigger pins and stacks the five scenes. The previous scene recedes while the next character covers it, with restrained image parallax.
- Desktop and 390 by 844 layouts passed visual review. The compact view preserves the red signal, name, portrait and readable statement.
- Reduced-motion handling is implemented through `gsap.matchMedia()` and all animation selectors are scoped to the component.
- Final browser console warnings/errors: none.

## Revision 3 acceptance

- The corrected path is now verified: the first centered-character click enters focus mode and immediately reveals curved typography cards on both sides of the isolated character.
- The center of the CircularGallery is intentionally transparent, so the character remains the focal layer while the cards form a readable background arc.
- Side cards remain draggable and retain the original inertia, 200 ms snap, bend and infinite-wrap behavior.
- Desktop shows two generous editorial cards; the compact layout scales the same cards down so both side arcs remain visible at 390 by 844.
- The optional `FULL VIEW` action remains available, but it is no longer required to reveal the design notes.
- Final desktop browser console warnings/errors: none.

## Revision 2 acceptance

- Required path verified: select the centered character, click the character again, then reveal the curved note cards.
- Gallery planes contain generated typography only. No character or photographic images are used inside the cards.
- Six note themes are included: art direction, palette logic, illustration, composition, character study and system thinking.
- Original CircularGallery drag, inertia, 200 ms snap, bend and infinite-wrap behavior remains intact.
- Desktop curved arrangement and mobile single-card reading mode both passed visual review.
- Final browser console warnings/errors: none.

## Visual truth

- Selected source 01: `C:\Users\Zx\.codex\generated_images\019fef2a-4029-7431-9574-5b1735dbfe88\exec-43d8e248-45f1-4426-b8f3-a9e89b9127c0.png`
- Selected source 03: `C:\Users\Zx\.codex\generated_images\019fef2a-4029-7431-9574-5b1735dbfe88\exec-22c7e196-35ab-4fd3-abeb-002ca0018548.png`
- Product brief: `C:\Users\Zx\.codex\attachments\e5dc10c1-19f6-4ca5-80f8-589c53bd284b\pasted-text.txt`
- Implementation capture: `D:\VibCoding\Test_8_11\toonhub\implementation-desktop.png`
- Same-input comparison surface: `http://127.0.0.1:4174/qa-comparison.html`

## Capture conditions

- Desktop viewport: 1440 × 1024, device scale factor 1
- Mobile viewport: 390 × 844, device scale factor 1
- States checked: carousel, focus, gallery, gallery after drag, gallery return, mobile carousel, mobile focus
- Source mock dimensions: 1488 × 1057

## Comparison findings

- The implementation preserves the selected references' pale paper palette, restrained line work, editorial typography, generous negative space, and character-first hierarchy.
- The final hero deliberately combines source 01's quiet minimalism with source 03's stronger editorial grid and character-system framing, as requested.
- Character framing remains readable at desktop and mobile sizes. The focus state uses an intentional editorial crop while keeping the face and full silhouette legible on mobile.
- The gallery uses the same visual language while separating its header from the hero header; the duplicate-header overlap found in the first pass was removed.
- No stretched imagery, placeholder assets, broken spacing, unintended gradients, heavy shadows, or nested-card styling were found.

## Interaction and engineering checks

- Carousel previous/next and centered-character entry: passed
- Focus enter/return transitions: passed
- Gallery enter/return transitions: passed
- CircularGallery pointer drag, inertia, 200 ms snap, infinite wrapping, active index/title synchronization: passed
- Responsive desktop/mobile layouts: passed
- Keyboard hooks and reduced-motion styling present
- Local `/api/health` integration: passed
- Browser console warnings/errors: none
- `npm run build`: passed
- `npm run test:sites`: 4/4 passed

## Comparison history

1. First focus capture exposed excessive top cropping; focus transform origin and scale were recalibrated.
2. First gallery capture exposed the underlying hero header; gallery states now suppress it.
3. Final desktop, gallery, dragged-gallery, and mobile captures passed visual review.
