## MODIFIED Requirements

### Requirement: Dashboard lists sessions and workspaces with live status
The hub SHALL serve an authenticated dashboard listing running sessions and stopped registered workspaces, with live shell status and explicit Open or Start actions under the hub origin.

#### Scenario: Dashboard rows identify workspaces and shell state
- **WHEN** the authenticated dashboard renders its rows
- **THEN** every row SHALL use the mutable workspace display name as title and source path as secondary text; stable ids MAY appear as advanced URL details but MUST NOT be the primary label
- **AND** running rows SHALL show shell count, attached/detached state and best-effort foreground-process label from the child's terminal session inventory; stopped rows SHALL offer Start
- **AND** Open and Start SHALL be each row's primary action and renaming a quiet one
- **AND** a running row whose agent awaits an answer SHALL read `Awaiting you`
- **AND** Open SHALL navigate to `/s/<id>/`, and the dashboard SHALL share the hub origin and PWA installation with its linked sessions

#### Scenario: Running session shows live shell detail
- **WHEN** a session has two shells, one running a long-lived TUI, and the user opens the dashboard
- **THEN** the session's row reports the shells and the foreground-process label under its workspace display name

#### Scenario: Jump into a session
- **WHEN** the user activates Open on a running session's entry
- **THEN** the browser navigates to that session's stable `/s/<id>/` URL and the SPA loads

#### Scenario: Resume a stopped workspace
- **WHEN** the user activates Start on a stopped workspace
- **THEN** the hub starts a session for it via the workspace's backend and the entry becomes running

### Requirement: Dashboard can stop a running session
The dashboard SHALL offer a stop action per running session that terminates the session's server after an explicit confirmation in the Hub's own dialog naming the workspace. A stop that races an in-flight session start SHALL await the start and then terminate the child, so no session can come alive after its stop was reported.

#### Scenario: Stop requires confirmation
- **WHEN** the user activates stop on a running session and confirms
- **THEN** the session's child process is terminated and the workspace moves to the stopped list

#### Scenario: The confirmation names only what will end
- **WHEN** the stop confirmation is shown
- **THEN** it SHALL say `workspace`, mention shells only when the workspace has some or they could not be counted, and mention agents only when one is working or awaiting an answer
- **AND** Cancel SHALL hold focus, and Cancel or Escape SHALL leave the workspace running

### Requirement: Worktree-capable dashboard uses selected Active groups layout
Active groups SHALL be the sole worktree-capable dashboard layout, preserving original presentation, lifecycle actions, exact branches, provenance, and safety. Repository headings SHALL own parent Rename and fork; main checkouts SHALL have independent rows and lifecycle. No-capability product behavior SHALL remain unchanged.

#### Scenario: Active groups remain stable across dashboard operations
- **WHEN** the dashboard loads, reloads, creates, deletes, starts, or stops a checkout
- **THEN** it SHALL use reusable actual dashboard presentation with no discarded alternative or layout toggle
- **AND** original row styling/actions, exact branches, provenance, and safety SHALL remain, with no-capability behavior unchanged
- **AND** a separate main row SHALL expose its actual branch and independent lifecycle

#### Scenario: Repository actions align and share the fork glyph
- **WHEN** a repository heading renders at desktop or narrow width
- **THEN** parent Rename and fork SHALL be grouped at the trailing edge aligned with subordinate rows' Open/Stop edge, with fork last, wrapping beneath the name without horizontal overflow

#### Scenario: Every fork control uses the same single-definition glyph
- **WHEN** a fork control renders on a dashboard heading or a picker group header
- **THEN** it SHALL draw one shared glyph defined in a single place

#### Scenario: Main stops while a child runs
- **WHEN** main Stop is activated
- **THEN** only main stops and child runtime remains unchanged; children can also start while main is stopped
- **AND** the repository stays under Active with a clearly stopped main row until the last running checkout stops

#### Scenario: Active and inactive group treatment
- **WHEN** the worktree-capable dashboard loads
- **THEN** groups with any running checkout appear first under Active, stopped children are under expandable `N stopped worktrees`, and entirely stopped repositories are under collapsed Inactive groups, each with a visible Start beside its summary while folded
- **AND** the fork control SHALL carry the visible label `Add worktree`, and a worktree created from the dashboard SHALL be unfolded, highlighted and brought into view
- **AND** desktop/touch keyboard disclosures and mixed/all-stopped evidence are required

### Requirement: Worktree dialogs are client-rendered from the published JSON
One unchanged client dialog module SHALL render every worktree view from published Hub JSON in both picker and dashboard. The published contract, capability discovery, contextual recovery, and prefix-aware requests SHALL support equivalent behavior without server-rendered fragments or redirects.

#### Scenario: Both entry points discover and render the entire worktree family
- **WHEN** picker or dashboard offers worktree views
- **THEN** the same unchanged client module SHALL render the unregistered-checkout list, new/existing-branch create, delete, register, forget, and retry-open from published JSON with identical roles, labels, copy, and keyboard behavior
- **AND** the Hub SHALL NOT serve HTML fragments or action redirects, and no worktree path SHALL be excluded from the published API contract
- **AND** discovery SHALL use published state's worktree API field only when served, a boolean main-checkout fork marker, and existing parent configuration navigation
- **AND** client requests SHALL use the application URL helper for relocated sessions

#### Scenario: Dialog results stay in their originating flow
- **WHEN** creation succeeds on any entry path
- **THEN** its dialog SHALL close, source lists refresh, and a small success-coloured `Created <branch>` confirmation with explicit Open SHALL appear at viewport top without automatic switching, and SHALL leave by itself unless pointed at, focused or reporting an Open
- **WHEN** an operation is refused or registration fails after checkout retention
- **THEN** a short actionable reason SHALL replace normal consequences in the originating flow, with retry only where meaningful and registration retry on that same retained checkout
#### Scenario: An unusable branch name is explained
- **WHEN** the typed branch name cannot be used
- **THEN** Create SHALL stay disabled and the dialog SHALL say why beside the field, offering a hyphenated name when spaces are the reason

#### Scenario: Removing a registration reads as harmless
- **WHEN** Remove from Uatu is confirmed for a checkout
- **THEN** the dialog SHALL say in plain words that files and branch stay on disk, with Cancel and one neutral Remove from Uatu button and no checkbox
- **AND** the file-deleting Delete worktree action SHALL be the destructive-coloured one, on the dashboard and in its dialog

#### Scenario: Every missing or replaced path offers refresh without recreation
- **WHEN** a picker or dashboard row shows a missing or replaced path
- **THEN** it SHALL offer inline Retry refresh and MUST NOT recreate a checkout

#### Scenario: Live inventory and branch selection preserve the active workspace
- **WHEN** `worktrees` invalidation reaches an open register list
- **THEN** it SHALL refresh without changing active document, terminal context, or conversation
- **WHEN** any branch list opens or an option is chosen
- **THEN** it SHALL open expanded with full local/remote listing, and pointer, touch, and keyboard selection SHALL commit the option and enable Create alike

#### Scenario: Both entry points render the same dialog
- **WHEN** a user opens worktree creation, deletion, registration or forget from the in-workspace picker and from the Hub dashboard
- **THEN** each renders from the published worktree JSON with the same dialog roles, labels and copy, and no navigation to a server-rendered worktree page or redirect occurs

#### Scenario: Refusal is shown where the user is working
- **WHEN** an operation is refused, whether by validation, a safety blocker or a failed stop
- **THEN** the originating dialog shows its short actionable reason in place of the normal consequences, keeps the user's valid draft where one exists, and nothing is mutated

#### Scenario: Unavailable checkout offers refresh, not recreation
- **WHEN** a registered checkout's path is missing or now holds a different checkout
- **THEN** the row stays visible and disabled with an inline Retry that re-reads authoritative inventory, and no create or recreate action is offered

## ADDED Requirements

### Requirement: Hub pages ask in their own dialogs
Every confirmation and text question on the Hub's pages SHALL be a dialog of the Hub's own, never the browser's confirm or prompt. Cancel and Escape SHALL change nothing, and a destructive question SHALL start with Cancel focused.

#### Scenario: Starting without credentials keeps its warning
- **WHEN** the user starts a workspace with no assigned credentials
- **THEN** a dialog SHALL say that Git authentication and commit signing may not work, and start only when confirmed

### Requirement: Settings and Add workspace name their controls
Settings and Add workspace SHALL give every text field a visible label, group Add workspace's open, create and clone tasks under headings, keep the same navigation links as the other Hub pages, and offer only controls that can act.

#### Scenario: Controls that cannot act are disabled
- **WHEN** personal chat preferences are unchanged, or workspace defaults cannot be read
- **THEN** Save SHALL be disabled for the preferences, and the defaults controls SHALL be disabled with the reason and a Retry

#### Scenario: Fields and chips are legible and named
- **WHEN** either page renders in light or dark
- **THEN** both private key fields SHALL have distinct accessible names, and status chips and primary buttons SHALL meet 4.5:1 contrast, chips at 11px or more

#### Scenario: Notifications does not move the navigation
- **WHEN** Settings offers notification enrollment
- **THEN** its control SHALL be in the page, not among the navigation links

### Requirement: A refused sign-in keeps the user name
After a refused sign-in the form SHALL keep the submitted user name, leave the password empty and focused, and announce the error. The answer MUST NOT differ between a known and an unknown user name.

#### Scenario: Wrong password
- **WHEN** a sign-in is refused for invalid credentials
- **THEN** the user name is filled in, the password field has focus and is described by the error
