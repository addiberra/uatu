## ADDED Requirements

### Requirement: Themed surfaces take their colours from the token palette
Themed colors SHALL be expressed as CSS custom properties in the root token
block, with light and dark values resolved by the active scheme. Feature
styles SHALL reference tokens rather than scheme-specific color literals, so
a surface cannot be light in one scheme's layout and unreadable in the other.
Vendored theme stylesheets (rendered-Markdown styling, syntax-highlight token
colors) SHALL participate by pairing the light stylesheet with its dark
sibling, selected by the active scheme.

#### Scenario: Rendered document styling matches the scheme
- **WHEN** a Markdown or AsciiDoc document is previewed under the dark scheme
- **THEN** the rendered body uses the dark Markdown stylesheet
- **AND** fenced code blocks use the dark syntax-highlight palette

#### Scenario: The pinned preview header adapts to the scheme
- **WHEN** the preview header renders under the dark scheme
- **THEN** its opaque background is the dark surface token, not hardcoded white

#### Scenario: The file tree in the sidebar
- **WHEN** the Files pane is shown in either scheme
- **THEN** the tree has the sidebar's own surface colour, not one of its library's

## REMOVED Requirements

### Requirement: Themed surfaces read from the token palette

**Reason**: The preview header is opaque; the scenario about its translucent surface no longer holds.

**Migration**: `Themed surfaces take their colours from the token palette` replaces it.
