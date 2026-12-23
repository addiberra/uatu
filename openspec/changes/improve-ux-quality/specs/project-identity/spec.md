## MODIFIED Requirements

### Requirement: Tab title carries the project label
The client SHALL set `document.title` to `<open-file-name> · <project-label> — UatuCode`, or `<project-label> — UatuCode` when no file is open. It SHALL update whenever a state payload is applied and whenever the previewed file changes, without a reload.

#### Scenario: Title set on boot
- **WHEN** the app boots against a session watching a root labeled `my-project`
- **THEN** `document.title` ends in `my-project — UatuCode`

#### Scenario: Title tracks state refreshes
- **WHEN** a subsequent state payload changes the watched roots
- **THEN** `document.title` reflects the newly derived label

#### Scenario: Title names the open file
- **WHEN** `guides/setup.md` is open in a session labeled `my-project`
- **THEN** `document.title` is `setup.md · my-project — UatuCode`

#### Scenario: No project label
- **WHEN** a session watches no root and no file is open
- **THEN** `document.title` is `UatuCode`
