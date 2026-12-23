## MODIFIED Requirements

### Requirement: Wrap toggle is hidden where wrapping is not meaningful

The Wrap toggle SHALL NOT appear in Rendered (Markdown / AsciiDoc body)
view in the Single layout. It SHALL appear in Side by side and Stacked, where
it wraps the Source pane. Its visibility SHALL follow the active view using the same mechanism
that hides unsupported view-mode segments.

#### Scenario: Hidden in Rendered view
- **WHEN** the active view-mode is Rendered in the Single layout
- **THEN** no Wrap toggle is shown in the preview toolbar

#### Scenario: Shown again when returning to a wrappable view
- **WHEN** the user switches from Rendered to Source or Diff
- **THEN** the Wrap toggle reappears reflecting the current global preference

#### Scenario: Shown in the split layouts
- **WHEN** the layout is Side by side or Stacked
- **THEN** the Wrap toggle is shown
- **AND** activating it wraps the lines of the Source pane
