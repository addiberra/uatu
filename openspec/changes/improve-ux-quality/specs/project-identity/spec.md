## MODIFIED Requirements

### Requirement: Session derives a stable project label
The client SHALL derive a project label from the state payload's roots: the first root's label when one root is watched, and `<first-label> +N` (where N is the count of additional roots) when several are watched. When the payload carries no roots, the label SHALL be absent and identity surfaces SHALL fall back to plain `UatuCode` branding.

#### Scenario: Single root uses its label
- **WHEN** the state payload contains one root labeled `my-project`
- **THEN** the derived project label is `my-project`

#### Scenario: Multiple roots use first label plus count
- **WHEN** the state payload contains three roots and the first is labeled `docs`
- **THEN** the derived project label is `docs +2`

#### Scenario: No roots falls back to plain branding
- **WHEN** the state payload contains no roots
- **THEN** the tab title is `UatuCode` and no project marker is shown

### Requirement: Tab title carries the project label
The client SHALL set `document.title` to `<project-label> — UatuCode` whenever a state payload is applied (initial boot and live refreshes), so re-derivation is idempotent and reflects root changes without a reload.

#### Scenario: Title set on boot
- **WHEN** the app boots against a session watching a root labeled `my-project`
- **THEN** `document.title` is `my-project — UatuCode`

#### Scenario: Title tracks state refreshes
- **WHEN** a subsequent state payload changes the watched roots
- **THEN** `document.title` reflects the newly derived label

## ADDED Requirements

### Requirement: Identity badge and favicon text stays readable
The repository badge and the favicon initial SHALL be white or black, whichever contrasts more with the identity colour, giving at least 4.5:1 on every hue.

#### Scenario: A light hue
- **WHEN** the identity hue is yellow or green
- **THEN** the badge and favicon text are black
