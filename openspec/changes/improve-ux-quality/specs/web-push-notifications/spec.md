## ADDED Requirements

### Requirement: Notification settings name each workspace unambiguously
The workspace list in the notification settings SHALL name a linked worktree by its workspace and its branch, and SHALL list it directly after that workspace.

#### Scenario: Two workspaces have worktrees on the same branch
- **WHEN** workspaces `atlas-docs` and `field-notes` each have a worktree on `feature/judge` and the notification settings open
- **THEN** the choices SHALL read `atlas-docs`, `atlas-docs · feature/judge`, `field-notes` and `field-notes · feature/judge`, in that order
