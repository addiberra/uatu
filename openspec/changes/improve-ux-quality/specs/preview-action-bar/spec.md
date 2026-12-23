## MODIFIED Requirements

### Requirement: Narrow viewports stack the preview toolbar below the heading

When the preview header itself is narrow, it SHALL stack its heading above a wrapping toolbar, whatever the window's width or pointer type. Controls MUST stay visible and tappable without crushing the title or overflowing horizontally, while the header stays pinned and opaque.

#### Scenario: Stack at a width-based breakpoint without losing controls
- **WHEN** the header is below the breakpoint chosen so portrait phones stack but landscape phones do not, regardless of pointer type
- **THEN** the heading appears first in a column, followed by a separate wrapping toolbar row containing view segments, wrap control, and action icons
- **AND** every control MUST stay visible and tappable, the toolbar MUST NOT crush or clip the title, and the header MUST NOT overflow horizontally

#### Scenario: Preserve header treatment while changing row layout
- **WHEN** the available width changes the preview-header layout
- **THEN** the header stays pinned and opaque in both layouts

#### Scenario: Portrait phone shows title and controls on separate rows
- **WHEN** the preview header renders at a portrait-phone width with a document active
- **THEN** the heading occupies its own full-width row and the toolbar renders below it
- **AND** all applicable controls (view segments, wrap, copy-source, outline) are visible and tappable
- **AND** no horizontal page scroll is introduced

#### Scenario: Landscape phone and desktop keep the single-row header
- **WHEN** the preview header renders wider than the breakpoint
- **THEN** heading and toolbar share one row exactly as today

#### Scenario: Preview squeezed by a neighbour
- **WHEN** the sidebar, Chat or a right-docked terminal leaves the header narrow in a wide window
- **THEN** the toolbar takes a row of its own and nothing in the header overlaps

#### Scenario: Compact heading
- **WHEN** the header is stacked
- **THEN** the path stays on one line, its folders shortening before the file's name and never breaking inside a word
- **AND** the "Preview" label and the short SHA are hidden and the facts stay on one line

### Requirement: Touch devices can adjust the preview text size
On coarse-pointer devices the preview action bar SHALL provide decrease/increase text-size controls that scale the preview document content only — application chrome is unaffected — by stepping a bounded scale (roughly 85% to 150%) with layout reflow (a text-size change, not a zoom). The chosen step SHALL persist per device across reloads and documents. The controls SHALL NOT appear on fine-pointer devices, nor beside a diff's change controls, since the scale does not reach a diff.

#### Scenario: Larger reading text on a phone
- **WHEN** a user on a coarse-pointer device taps the increase-text-size control twice
- **THEN** the document body text renders two steps larger with lines re-wrapped to the viewport
- **AND** the preview header and sidebar chrome are unchanged

#### Scenario: Step persists across documents and reloads
- **WHEN** the user picks another document and later reloads the page
- **THEN** the preview renders at the previously chosen text-size step

#### Scenario: Bounds are enforced
- **WHEN** the user reaches the maximum step and taps increase again
- **THEN** the size does not change and the control communicates it is at its limit

#### Scenario: Desktop action bar is unchanged
- **WHEN** the action bar renders on a fine-pointer device
- **THEN** no text-size controls are shown

## ADDED Requirements

### Requirement: Preview controls are large enough to hit
In touch mode every control in the preview toolbar, the layout chooser and the Diff style toggle SHALL take a tap across at least 44 × 44 px. In desktop mode each SHALL be at least 24 px in both directions. The "Preview" label SHALL be at least 11 px where it shows.

#### Scenario: Phone toolbar
- **WHEN** a Markdown document is shown on a 390 px wide phone
- **THEN** a tap 21 px from a control's centre, in any direction, reaches that control
- **AND** the whole toolbar fits on one row
