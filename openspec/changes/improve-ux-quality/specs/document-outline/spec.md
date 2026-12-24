## ADDED Requirements

### Requirement: Opening and closing the outline keeps the reading position
The block at the top of the visible document SHALL stay where it is when the outline opens or closes, although the document reflows. Closing the rail during a jump SHALL finish the jump. Returning the focus to the toggle MUST NOT scroll the document.

#### Scenario: Close after a jump
- **WHEN** the reader selects a heading in the rail and closes the outline
- **THEN** that heading is still at the top of the visible document

#### Scenario: Open while reading
- **WHEN** the reader opens the outline part-way down a document
- **THEN** the text they were reading stays in place

### Requirement: The outline follows the Preview in reading order
The outline panel SHALL come directly after the Preview in the document's order, before Chat and the terminal, and its toggle SHALL name it as the element it controls. Closing it while it holds the focus SHALL return the focus to the toggle.

#### Scenario: Tab leaves the outline
- **WHEN** the focus is on the outline's last entry and the reader presses Tab
- **THEN** the focus moves to what follows the Preview, such as Chat

#### Scenario: Escape
- **WHEN** the focus is in the outline and the reader presses Escape
- **THEN** the outline closes and its toggle has the focus

## MODIFIED Requirements

### Requirement: Opening the outline does not summon the software keyboard

The outline SHALL NOT move focus into its filter input on coarse-pointer
devices, so that opening it does not raise the software keyboard over the
heading list. The filter SHALL remain reachable by direct activation, and
focus-on-open SHALL be retained for fine-pointer devices. Only the reader's
opening it moves the focus: a file that opens while the outline is open MUST NOT.

#### Scenario: Opening on a touch device leaves the filter unfocused
- **WHEN** the user opens the outline on a coarse-pointer device
- **THEN** the filter input is not focused
- **AND** the full heading list is visible

#### Scenario: Tapping the filter still focuses it
- **WHEN** the user activates the filter input on a coarse-pointer device
- **THEN** the input takes focus and filtering behaves as specified

#### Scenario: Fine-pointer devices keep focus-on-open
- **WHEN** the user opens the outline on a fine-pointer device
- **THEN** the filter input takes focus as it does today

#### Scenario: Another file opens
- **WHEN** the outline is open and the reader opens another file from the tree
- **THEN** the outline lists that file's headings and the focus stays in the tree

### Requirement: Outline enumerates rendered document headings

The system SHALL build the outline by enumerating the heading elements
(`h1` through `h6`) in the rendered preview DOM, capturing each heading's level,
text, and element reference. This SHALL work identically for Markdown and
AsciiDoc documents without renderer-specific logic.

#### Scenario: Markdown document with headings
- **WHEN** a Markdown document containing multiple heading levels is rendered
- **THEN** the outline lists one entry per heading in document order
- **AND** each entry is indented according to its heading level

#### Scenario: AsciiDoc document with headings
- **WHEN** an AsciiDoc document containing multiple heading levels is rendered
- **THEN** the outline lists one entry per heading in document order using the
  same enumeration path as Markdown

#### Scenario: Document with no headings
- **WHEN** a rendered document contains no heading elements
- **THEN** the outline is not available and its toggle is disabled

### Requirement: Outline is docked beside the content

As a rail the outline SHALL be docked at the right of the preview, as tall as its headings need and no taller than the visible preview. The document SHALL reflow beside it; closing it SHALL release that space. Over two columns the reader chose where they are narrow, it SHALL lie over the document instead and reserve nothing. Over two stacked panes it SHALL stand beside Source alone, no lower than it, while Source is at least 200 px high. The sheet SHALL reserve no space and SHALL NOT reflow the document.

#### Scenario: Docking reflows the document
- **WHEN** the outline is open in the rail presentation
- **THEN** the document reflows so its content is not covered by the panel

#### Scenario: Closing releases reserved space
- **WHEN** the user closes the outline in the rail presentation
- **THEN** the document returns to full width

#### Scenario: The sheet reserves no space
- **WHEN** the outline is open in the sheet presentation
- **THEN** the document reserves no gutter and its text column is unchanged
  from when the outline was closed

#### Scenario: Crossing the threshold releases the gutter
- **WHEN** an open rail becomes a sheet because the available width shrank
- **THEN** the reserved gutter is released and the document returns to full
  width

#### Scenario: Two columns too narrow to give up room
- **WHEN** the reader chose Side by side where columns are narrow, and opens the outline in a 1080 px wide preview
- **THEN** both panes keep their width, and the outline lies over Rendered with its close control in view
- **WHEN** they choose an entry, press Escape or open another document
- **THEN** the outline closes

#### Scenario: Stacked panes
- **WHEN** Both is stacked and the reader opens the outline as a rail
- **THEN** Source makes room for it and Rendered keeps the whole width below it

#### Scenario: A short outline
- **WHEN** the rail lists three headings in a tall window
- **THEN** the panel ends just below the third one
- **WHEN** it lists more headings than fit
- **THEN** it ends at the bottom of the visible preview and its list scrolls

### Requirement: Outline supports filtering headings

The outline SHALL provide a text input that filters the visible heading entries
by substring match. Filtering SHALL affect only which entries are visible and
SHALL NOT change which heading is tracked as active. Enter in the input SHALL
open the first match. The outline SHALL open with an empty filter.

#### Scenario: Filtering the outline
- **WHEN** the user types text into the outline filter
- **THEN** only entries whose text matches are shown

#### Scenario: Filter does not disturb active tracking
- **WHEN** a filter hides the currently active heading's entry
- **THEN** active-heading tracking continues against the real document position

#### Scenario: Enter opens the first match
- **WHEN** the filter leaves one entry or more and the user presses Enter
- **THEN** the document scrolls to the first one's heading as if the entry had been clicked

#### Scenario: Enter with nothing typed
- **WHEN** the filter is empty and the user presses Enter
- **THEN** nothing happens

#### Scenario: Opened again
- **WHEN** the reader closes the outline with text in its filter and opens it again
- **THEN** the filter is empty and every heading is listed

### Requirement: Outline navigation jumps to the heading

The system SHALL scroll the corresponding heading into view when the user
selects an outline entry, working even when heading IDs are missing or
duplicated by falling back to the captured element reference. The jump SHALL act
on the effective scroll container for the current layout and UI mode, and the
heading SHALL land clear of the sticky preview header in every layout and UI
mode, including touch mode, where the page scrolls rather than the preview
shell.

#### Scenario: Jump to a section
- **WHEN** the user selects an outline entry
- **THEN** the corresponding heading is scrolled into view in the preview

#### Scenario: Heading without a usable ID
- **WHEN** the user selects an entry whose heading has a missing or duplicated
  ID
- **THEN** navigation still scrolls to the correct heading element

#### Scenario: Jump lands below the sticky header in touch mode
- **WHEN** the user taps an outline entry in touch mode
- **THEN** the heading is scrolled into view and is fully visible below the
  sticky preview header rather than hidden underneath it

### Requirement: Outline highlights the active heading on scroll

The outline SHALL highlight the entry for the heading scrolled into view, follow the reader's scrolling, and mark that entry alone with `aria-current="location"`. The tracking SHALL observe the scroll container that is active for the current layout and UI mode, through the event target that emits its scroll events (the document, for the viewport scroller), and SHALL be rebuilt when the document remounts, the layout changes, or the UI mode changes.

#### Scenario: Active heading updates while scrolling (single layout)
- **WHEN** the user scrolls the preview in single layout
- **THEN** the outline entry for the heading currently in view is highlighted
  and updates as scrolling continues

#### Scenario: Active heading updates while scrolling in touch mode
- **WHEN** the user scrolls a document in touch mode with the outline open
- **THEN** the outline entry for the heading currently in view is highlighted
  and updates as scrolling continues

#### Scenario: Active heading tracking survives a layout change
- **WHEN** the user switches between single and split layout with the outline
  open
- **THEN** active-heading highlighting continues to work against the newly
  active scroll container

#### Scenario: Active heading tracking survives a UI-mode switch
- **WHEN** the user switches between touch and desktop mode with the outline
  open
- **THEN** active-heading highlighting continues to work against the newly
  active scroll container

#### Scenario: Active heading tracking survives a document remount
- **WHEN** the rendered document is replaced (e.g. a watched file changes)
- **THEN** the outline is rebuilt from the new content and active-heading
  highlighting continues to work

#### Scenario: A screen reader finds the current section
- **WHEN** the reader scrolls or jumps from one section to another with the outline open
- **THEN** exactly one entry has `aria-current="location"`, the one for the section in view
