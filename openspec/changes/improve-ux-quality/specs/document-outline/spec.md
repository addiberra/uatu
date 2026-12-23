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

### Requirement: Outline supports filtering headings

The outline SHALL provide a text input that filters the visible heading entries
by substring match. Filtering SHALL affect only which entries are visible and
SHALL NOT change which heading is tracked as active. Enter in the input SHALL
open the match when there is exactly one.

#### Scenario: Filtering the outline
- **WHEN** the user types text into the outline filter
- **THEN** only entries whose text matches are shown

#### Scenario: Filter does not disturb active tracking
- **WHEN** a filter hides the currently active heading's entry
- **THEN** active-heading tracking continues against the real document position

#### Scenario: Enter opens the only match
- **WHEN** the filter leaves one entry and the user presses Enter
- **THEN** the document scrolls to that heading as if the entry had been clicked

#### Scenario: Enter with several matches
- **WHEN** the filter leaves more than one entry and the user presses Enter
- **THEN** nothing happens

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
