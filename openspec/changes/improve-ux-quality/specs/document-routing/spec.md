## ADDED Requirements

### Requirement: Back and Forward restore the scroll position
Back and Forward SHALL return a document to the scroll position it had when the reader left it, in preference to its address's fragment. That position SHALL last for the page's lifetime. Opening a document any other way SHALL start at its top or its fragment, except the first one of a new page (see "A new page opens at the place its tab left").

#### Scenario: Back after following a link
- **WHEN** the reader scrolls down a document, opens another and presses Back
- **THEN** the first document shows the place they left
- **AND** Forward does the same for the second

#### Scenario: Opening from Files
- **WHEN** the reader selects a document they read earlier
- **THEN** it opens at its top

### Requirement: A new page opens at the place its tab left
A page that opens the document its browser tab last showed in that workspace SHALL go to the source line the reader had at the top, in whatever view and width it now has. A fragment in the address SHALL win. In a file changed meanwhile it SHALL go to the same line of text, or the nearest unique line above it that is still there, or else stay at the top. Only hashes and line numbers SHALL be stored, for the tab's session.

#### Scenario: To another workspace and back
- **WHEN** the reader scrolls down a document, opens another workspace or the Hub in the same tab, and returns
- **THEN** the text they were reading is at the top of the visible document

#### Scenario: The file has grown
- **WHEN** lines were added above that place meanwhile
- **THEN** the same text is at the top, not the same line number

#### Scenario: The text is gone
- **WHEN** nothing at or above the place is left in the file
- **THEN** the document opens at its top
