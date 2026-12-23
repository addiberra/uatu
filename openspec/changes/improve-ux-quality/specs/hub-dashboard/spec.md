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

### Requirement: Hub offers explicit worktree lifecycle navigation
The workspace switcher SHALL focus on switching, on creating worktrees in the current repository through **+ New**, and on each other checkout's lifecycle through its row's More actions, with explicit checkout identity. Real switcher and dashboard surfaces SHALL preserve lifecycle, provenance, safety, accessible interaction, and independent workspace context without generic Details navigation.

#### Scenario: Picker repository identity and grouping are unambiguous
- **WHEN** the switcher shows workspaces with or without repository-family membership
- **THEN** the status card SHALL name the current checkout's repository followed by its branch, identically for main and child, and the chip and touch button SHALL name the repository first and the branch as secondary text
- **AND** Checkouts rows SHALL share one left edge without indentation or tree lines, naming a main checkout by its repository and a worktree by its branch, with the branch and one state on a muted second line; checkouts of more than one repository SHALL be grouped under compact repository headings (the current repository's first), and a row never repeats its repository
- **AND** workspaces without a repository family SHALL keep only their display name without branch; grouping and identity MUST NOT be inferred from names

#### Scenario: Dashboard hierarchy preserves focused lifecycle and policy access
- **WHEN** the dashboard or switcher exposes worktree actions
- **THEN** the switcher SHALL have switching, one **+ New** for the current repository's main checkout, and each row's More actions (Delete worktree, Remove from Uatu, Retry refresh, as that row allows), without Details or other repositories' forks (those stay on the dashboard)
- **AND** the dashboard SHALL retain original rows/actions, explicit parent/repository hierarchy, exact branch child names and parent forks, with all group rows on one left edge and no child indentation/tree lines
- **AND** generic Details SHALL be absent; live-inherited parent credentials/shared policy SHALL be managed through Hub Settings' own navigation, without heading/child Configure controls
- **AND** Open/Start/Stop and Remove from Uatu (unregister) remain distinct from guarded owned-only Delete worktree, using existing secondary affordances when available

#### Scenario: Worktree recovery and opening preserve context on real surfaces
- **WHEN** the real switcher or dashboard surfaces are displayed
- **THEN** inventory, discovery, recovery, and missing-path states SHALL be reviewable, and errors SHALL provide relevant inline retry/actions
- **AND** compact creation omits policy/path/base readouts and defaults stopped without switching; explicit Open SHALL use separate stable `/s/<workspace-id>/` context and restore its own files/preview/terminal/chat without conversation migration
- **AND** external registration preserves path/ownership; missing/uncertain trees remain unavailable without silent recreation
- **AND** keyboard, touch, themes, and titlebar inset SHALL be supported, with no-capability dashboard behavior unchanged

#### Scenario: Fork targets the selected main workspace
- **WHEN** the reviewer activates **+ New** in the switcher or the fork on either of two main workspace rows on the real dashboard
- **THEN** a small dropdown offers New branch / worktree, Existing branch and Register worktree…, and creation targets that parent only without a source/path readout in the popup
- **AND** Register worktree… opens a compact list of only the checkouts Git lists for that repository that Uatu has not registered — each with its branch, ownership label and path, offering Register workspace for an external tree and Retry registration for a retained Uatu-created checkout — with `Every worktree Git lists is registered.` and Cancel when there are none
- **AND** neither child has a fork action or independent credential/settings form

#### Scenario: Compact creation has an explicit starting branch
- **WHEN** New branch / worktree is selected
- **THEN** the popup contains target title, Name, Create from and Create/Cancel; Create from uses the shared local/remote editable fuzzy combobox plus adjacent Fetch
- **AND** initial choice prefers local main then sole remote main, otherwise stays empty; current checkout does not control defaults and refetch never reapplies them
- **WHEN** Existing branch is selected
- **THEN** an editable fuzzy combobox covers all local/remote branches with badges and qualified names; picking fills the input exactly, edits clear selection and disable Create, reopening permits reviewing all refs, and arrows/Enter/Escape, focus, touch and empty results are supported
- **AND** the adjacent Fetch remote branches icon explicitly refreshes cached refs, preserving query and a valid choice or invalidating a disappeared choice, with loading and inline errors; opening does not fetch
- **AND** neither popup contains extra metadata/destination/configuration/ownership readouts; cancellation and no submission do not mutate
- **AND** clicking an initial local or remote row without typing commits the exact input value and enables successful Create

#### Scenario: Preserve dashboard and existing lifecycle access
- **WHEN** worktree capability data is present
- **THEN** the original dashboard row renderer, paths, status dots, shell/credential summaries, style and applicable Rename/Stop/Start/Remove actions remain, augmented by nesting, branch labels and parent forks
- **AND** children follow their parent while retaining truthful individual status/actions, and child rename remains excluded
- **AND** there is no generic Details navigation or per-repository Configure control, and the switcher's worktree controls are **+ New** and each row's More actions; parent policy stays on the Hub's Settings page, and the dashboard keeps its relevant recovery actions and guarded owned-only Delete

#### Scenario: Nested rows show unobtrusive truthful provenance
- **WHEN** child workspaces appear on the original-style dashboard
- **THEN** their exact branch remains primary and a small muted label states ownership first (the switcher's rows leave provenance out and show the branch and state instead): `External worktree` for a registered external tree, `Ownership uncertain` for an unverifiable one, and otherwise `from <recorded-source-ref>` or, for a Uatu-owned branch with no recorded history, `origin unknown`
- **AND** new branch sources reflect the exact selected starting ref, remote-created tracking branches show their selected remote ref, and existing-local/external branches without recorded history remain unknown
- **AND** labels do not change with parent checkout/configuration or upstream updates

#### Scenario: Current main checkout is not creation provenance
- **WHEN** the main workspace is checked out on feature/foo
- **THEN** dashboard and switcher display feature/foo compactly, distinct from repository identity and child origin labels
- **WHEN** the checkout changes, is detached, or its branch is unknown
- **THEN** refresh reflects the current ref or explicit Detached HEAD / Branch unknown state without guessing main or modifying child sourceRef

#### Scenario: Picker labels every checkout the same way and groups without indentation
- **WHEN** a user opens the switcher from a child worktree of a repository
- **THEN** the status card reads that checkout's repository followed by its branch, in the same weight and size as a main checkout's own repository-then-branch reading, and the chip keeps its running/stopped indicator and its activity badge
- **WHEN** the switcher lists checkouts of two repositories
- **THEN** **+ New** in the Checkouts heading belongs to the current repository, each repository's rows sit under its own small heading, and every row shares one left edge with no indentation or tree lines
- **AND** the switcher fits a 390 px viewport without horizontal overflow in both colour schemes

#### Scenario: Worktree actions are available without leaving the workspace
- **WHEN** a user opens the switcher while viewing a document or conversation
- **THEN** worktree registration, create and explicit switch actions are available there without first visiting the Hub dashboard
- **AND** opening or refreshing that list does not change the active document, terminal or conversation context

#### Scenario: Created workspace is opened deliberately
- **WHEN** creation succeeds without a start request
- **THEN** the popup closes, the source list/switcher/dashboard refreshes, the source remains selected and a small `Created <branch>` confirmation, rendered at the top of the viewport below the titlebar inset and in the app's success colour, offers Open while leaving the child stopped
- **AND** no Worktree ready, Details or registration popup opens automatically on any SPA, dashboard or review creation path
- **AND** only explicit Open starts then navigates to its separate stable session URL displaying its own files, preview, terminal and chat

#### Scenario: Partial creation is not described as total failure
- **WHEN** checkout creation succeeds but registration fails
- **THEN** a compact actionable error in the originating flow explains that the checkout and branch remain and offers same-checkout Retry registration rather than duplicate Create or a metadata dump

#### Scenario: Small screen deletion remains intelligible
- **WHEN** a touch user reviews deletion
- **THEN** the compact `Delete worktree?` dialog identifies `<parent display name> / <branch>` with no full path, internal IDs, ownership, status card, duplicate fields or configuration inside
- **AND** stopped copy is “The worktree’s files will be removed. The Git branch will be kept.” with Cancel and destructive Delete
- **AND** running copy is “Its Uatu terminal and agent sessions will stop, then the worktree’s files will be removed. The Git branch will be kept.” with Cancel and destructive Stop and delete, with no extra checkbox
- **AND** normal cases fit the phone viewport without dialog overflow or scrolling

#### Scenario: Safety blocker stays compact and cannot be bypassed
- **WHEN** preflight or recheck identifies dirty/untracked/ignored data, a lock, external ownership/activity, nested dependency or stop failure
- **THEN** a short actionable reason replaces normal deletion consequences and prevents proceeding, with Cancel/Close and retry only where meaningful
- **AND** files and registration remain; no force action or promise to stop unknown external applications is shown
- **WHEN** explicitly authorized known Uatu activity stops successfully and all checks pass
- **THEN** deletion closes the dialog and removes the row, preserves the branch, and uses existing safe navigation if the removed workspace was active

#### Scenario: Back restores usable navigation
- **WHEN** the user opens a worktree and returns via the switcher or browser history
- **THEN** the opening indicator clears, authoritative or explicitly stale checkout state is shown, and the returning workspace restores its own document/preview, terminal context and selected conversation
- **AND** neither workspace's conversations are migrated or replaced by those from the other checkout
