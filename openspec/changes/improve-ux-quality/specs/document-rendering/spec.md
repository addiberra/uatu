## MODIFIED Requirements

### Requirement: Show the active file's type in the preview header
The preview header SHALL display a small chip next to the document title indicating the active file's type. The chip SHALL show it in Rendered, Source and Diff alike, and MUST be hidden when there is no type to show.

#### Scenario: Selected file type determines the chip label
- **WHEN** a document is selected
- **THEN** Markdown SHALL show `markdown`, and AsciiDoc SHALL show `asciidoc`
- **AND** other text files SHALL show the mapped highlight.js language identifier (e.g. `yaml`, `python`, `typescript`) when one is mapped

#### Scenario: An active text file has an unmapped extension
- **WHEN** the active non-Markdown, non-AsciiDoc text file's extension does not map to a known language
- **THEN** the chip SHALL read `text`

#### Scenario: A YAML file shows a `yaml` chip
- **WHEN** a user selects a `config.yaml` file
- **THEN** the preview header shows a chip reading `yaml`

#### Scenario: A Markdown file shows a `markdown` chip
- **WHEN** a user selects a `README.md` file
- **THEN** the preview header shows a chip reading `markdown`

#### Scenario: An AsciiDoc file shows an `asciidoc` chip
- **WHEN** a user selects a `README.adoc` file
- **THEN** the preview header shows a chip reading `asciidoc`

#### Scenario: An unmapped text extension shows a `text` chip
- **WHEN** a user selects a text file whose extension is not in the language map
- **THEN** the preview header shows a chip reading `text`

#### Scenario: Empty preview hides the chip
- **WHEN** no document is selected
- **THEN** no preview-header type chip is visible

#### Scenario: Diff keeps the chip's value
- **WHEN** a Markdown file is shown in Diff
- **THEN** the chip reads `markdown`

## ADDED Requirements

### Requirement: Render GitHub alerts and task lists
A Markdown block quote whose first line is only `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` or `[!CAUTION]` SHALL render as that alert, with its title and colour and without the marker. A task-list item SHALL show its checkbox and no list bullet. Neither SHALL loosen the sanitizer.

#### Scenario: Alert
- **WHEN** a document contains `> [!WARNING]` followed by quoted text
- **THEN** the preview shows an alert titled `Warning` holding the text
- **AND** the marker is not shown

#### Scenario: Other bracketed text stays a quote
- **WHEN** a quote's first line has an unknown kind or more text after the marker
- **THEN** it renders as an ordinary block quote

#### Scenario: Task list
- **WHEN** a document contains `- [x] Done`
- **THEN** the item shows one checked, read-only checkbox and no bullet

### Requirement: Render AsciiDoc callouts as markers
Callout numbers in an AsciiDoc listing SHALL render as markers after the code they annotate, in highlighted and plain listings. Their HTML MUST NOT appear as text. The sanitizer SHALL admit only the `conum` class on that element.

#### Scenario: Callout in a highlighted listing
- **WHEN** a `[source,ruby]` listing contains `puts 1 # <1>`
- **THEN** the code is highlighted and followed by the marker `(1)`
- **AND** no `<b` appears in the text

### Requirement: Rendered content stays readable in both themes
Syntax colours in code blocks SHALL have a contrast of at least 4.5:1 against every surface code sits on, in both themes. A link focused from the keyboard in a rendered document SHALL show a visible focus ring in both themes.

#### Scenario: Syntax colours
- **WHEN** a highlighted code block is shown in the light or dark theme
- **THEN** each token has a contrast of at least 4.5:1 against its background

#### Scenario: Keyboard focus on a link
- **WHEN** the reader tabs to a link in a rendered document
- **THEN** the link has a solid outline at least 2 px wide

### Requirement: Copy leaves code uncovered where it always shows
On a device without hover, where a preview code block's Copy control is always visible, the code SHALL start below the control.

#### Scenario: Long first line on a phone
- **WHEN** a code block's first line spans the block's width on a touch device
- **THEN** the Copy control covers none of it
