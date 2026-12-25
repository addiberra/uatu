## MODIFIED Requirements

### Requirement: External discovery does not imply ownership or navigation
The Hub SHALL reconcile authoritative Git inventory through the existing picker without automatic navigation or ownership inference. External registration SHALL preserve path/provenance and require explicit action; missing or replaced checkouts SHALL remain unavailable rather than silently recreated or forgotten.

#### Scenario: Inventory refresh is authoritative and non-navigating
- **WHEN** navigator/workspace opens, relevant activity is observed, a bounded periodic refresh occurs, or manual refresh is requested
- **THEN** the Hub SHALL reconcile authoritative Git worktree inventory
- **AND** inventory updates including external discovery/reconnect MUST NOT change active workspace, selected document/preview, terminal context, or selected conversation
- **AND** missing/replaced paths SHALL expose unavailable/identity-conflict state without silent recreation, forgetting, fallback, or workspace/conversation switching

#### Scenario: Committed Uatu-created results immediately notify interested clients
- **WHEN** Uatu-created results commit
- **THEN** interested clients SHALL be notified immediately

#### Scenario: Picker discovery lists only unregistered Git checkouts
- **WHEN** users access creation, discovery, or switching
- **THEN** the in-workspace switcher (workspace-switcher) SHALL be primary, with its status card's repository-then-branch reading alike for main/child and no separate repository title above it
- **AND** its **Other workspaces** heading SHALL carry one text **+ New worktree in <repository>** control, named `New worktree in <repository>`, for the current repository's main checkout only, in place of the old dropdown's trailing fork on every repository header; its repository groups SHALL be separated, with no row indentation
- **AND** other repositories' fork controls SHALL remain on the Hub dashboard, whose repository headings keep their fork glyph
- **AND** Add existing worktree SHALL open one compact list of only Git-listed unregistered checkouts; registered checkouts SHALL remain picker/dashboard rows without a duplicate inventory surface

#### Scenario: External registration preserves ownership and explicit policy disclosure
- **WHEN** an external checkout is discovered or registered
- **THEN** it SHALL remain external, require explicit open/registration, and SHALL NOT be automatically cleaned up
- **AND** registration SHALL preserve existing path/provenance, disclose live parent policy, and name the child by exact local branch

#### Scenario: Every surface labels ownership without guessing branch origin
- **WHEN** any surface presents checkout ownership or origin
- **THEN** grouping and conventional paths SHALL NOT imply creation ownership
- **AND** it SHALL use `External worktree` for registered external checkouts, `Ownership uncertain` for unverifiable ones, and reserve `origin unknown` for Uatu-owned branches without recorded creation history

#### Scenario: Native agent creates a checkout
- **WHEN** a refresh observes a new tree created by an agent or external Git tool
- **THEN** the picker's Add existing worktree list offers explicit registration of that checkout, marked `External worktree` with its branch and path, and leaves the current workspace, document/preview, terminal context and conversation selected
- **AND** a Uatu-created checkout whose registration did not complete appears in that same list with Try adding again on that same checkout

#### Scenario: Native provider worktrees remain native
- **WHEN** Claude or OpenCode uses its own worktree or subagent behavior beside Uatu
- **THEN** Uatu leaves that lifecycle configuration intact and any discovered checkout remains external unless Uatu has verified creation provenance

#### Scenario: Registered external checkout disappears
- **WHEN** a registered external path is missing or belongs to a different checkout
- **THEN** the registration remains visible with a missing/identity-conflict explanation and start is refused until resolved

### Requirement: Creation supports explicit branch modes without force
The Hub SHALL create ordinary linked worktrees from explicit new-local, existing-local, or remote-tracking branch choices, validating paths, refs, names, availability, and occupancy without replacement, reset, or forced duplicate checkout. Loading/errors SHALL be inline. Compact client dialogs SHALL preserve exact branch intent and predetermined safe destinations.

#### Scenario: Parent forks offer explicit creation and unregistered-checkout choices
- **WHEN** a parent fork is opened
- **THEN** it SHALL offer From a new branch, From an existing branch, and Add existing worktree, the latter listing only Git-listed checkouts of that repository not registered by Uatu
- **AND** new creation SHALL show the title `New worktree in <repository>`, New branch name, Create from, and Create worktree/Cancel; Create from and Existing's Branch SHALL share accessible editable fuzzy local/remote semantics, badges, qualified refs, keyboard/touch, and empty results
- **AND** both dialogs SHALL be client-rendered from published worktree JSON with these roles, labels, copy, and keyboard behavior, no settings/details/ownership/extra metadata, and compact viewport-safe expanded lists with safely reachable buttons

#### Scenario: Branch lists default conservatively and exclude occupied targets
- **WHEN** Create from initially opens
- **THEN** it SHALL prefer local main, otherwise sole remote named main; ambiguous/absent mains SHALL require explicit choice, never current HEAD fallback

#### Scenario: Every branch-list opening exposes its full eligible listing
- **WHEN** either branch list opens, before anything is typed
- **THEN** it SHALL open expanded: Create from with full local/remote listing, Existing's Branch only unheld branches, excluding locals checked out by any listed checkout and remotes whose derived local tracking names exist locally
- **AND** when Existing's Branch has no eligible refs, it SHALL show `Every branch is already checked out. Create a new branch instead.` with Create disabled
- **WHEN** an explicit fetch completes
- **THEN** the same filtering SHALL apply, including the no-remaining-branches message and disabled Create

#### Scenario: Checked-out bases remain valid without forcing occupied targets
- **WHEN** creation validates a target or starting branch
- **THEN** checked-out targets MUST NOT be forced into another checkout, but a checked-out starting branch SHALL remain valid for a different new branch

#### Scenario: Fetch and combobox interaction preserve exact creation intent
- **WHEN** either branch combobox is displayed
- **THEN** it SHALL show cached refs without automatic network calls and an adjacent Fetch remote branches control, with inline loading/errors
- **WHEN** Fetch remote branches is activated
- **THEN** fetch SHALL retain name/query/valid choice, invalidate disappeared refs, and MUST NOT reapply defaults or substitute refs silently
- **WHEN** the user clicks, taps, presses Enter, edits, reopens, or dismisses a list
- **THEN** click/tap/Enter SHALL commit the exact ref and confirm choice, Enter MUST NOT submit, and touch SHALL commit options and activate footer actions like pointer clicks
- **AND** edits SHALL clear choice and disable Create; invalid/empty Name or pending operation SHALL disable new Create; reopening SHALL offer all refs
- **AND** Escape SHALL close list before popup, blur/click-away SHALL close list without losing first-click footer actions, and Cancel/reopen SHALL discard drafts and apply initial defaults only

#### Scenario: New Create is disabled for invalid names and pending operations
- **WHEN** Name is invalid or empty, or an operation is pending, regardless of list interaction
- **THEN** new Create SHALL be disabled

#### Scenario: Checkout destinations and branch names remain separate
- **WHEN** a new checkout is created from the selected repository and explicit branch mode
- **THEN** it SHALL use a new local branch from the selected starting branch, an existing local branch, or a new local tracking branch from the selected remote ref
- **AND** destination SHALL be predetermined sibling `<main-folder>.worktrees/<safe-branch-folder>`
- **AND** the dialog SHALL say where that is before anything is written: the folder new worktrees go in, and once a branch is named or chosen the full path, without a further request
- **AND** sanitized collisions SHALL be deterministic without overwrite, refusing if the disambiguated destination remains occupied

#### Scenario: Existing child workspace names reflect the current local branch
- **WHEN** a child workspace exists, including after an external branch switch
- **THEN** the child workspace name SHALL equal the exact current local branch, including slashes, not its sanitized folder name

#### Scenario: Branch occupancy checks are scoped to repository identity before creation
- **WHEN** branch occupancy is checked, including before a checkout is created
- **THEN** branch occupancy SHALL be scoped to repository identity, not globally to the displayed branch string

#### Scenario: Worktree controls do not offer destination forms or child branch rename
- **WHEN** worktree controls are displayed, including for an existing child outside creation
- **THEN** no destination/name form or child branch rename SHALL be offered

#### Scenario: Two branches sanitize to the same folder
- **WHEN** `feature/login` and `feature-login` target the same parent
- **THEN** their displayed names remain exact and their destinations are safely disambiguated by a deterministic suffix or refused without overwriting existing content

#### Scenario: Same branch in separate repositories
- **WHEN** two different main repository identities have children on `feature/login`
- **THEN** each displays that exact branch beneath its own main parent and neither conflicts with the other's checkout

#### Scenario: New branch defaults independently of current checkout
- **WHEN** the parent checkout is on feature/current and local main exists
- **THEN** initial Create from selects main, and creation uses that chosen base, not feature/current
- **WHEN** local main is absent
- **THEN** only a sole remote main is selected automatically; multiple remote mains or none leave the choice empty and Create disabled

#### Scenario: Explicit base and refetch retain intent
- **WHEN** a user selects another local or remote starting branch and explicitly fetches
- **THEN** name/query/valid selection remain exact, including after auth/network errors; a disappeared choice is cleared without redefaulting
- **WHEN** creation succeeds
- **THEN** the stopped child records the exact selected sourceRef, independently of subsequent parent checkout changes

#### Scenario: Existing branch can be selected
- **WHEN** a user selects an existing local branch not checked out elsewhere
- **THEN** creation uses that branch without reset or force

#### Scenario: Remote ref becomes a tracking branch
- **WHEN** a user selects a remote-qualified branch in the combined selector and confirms Create
- **THEN** creation derives its local name by removing the remote prefix and establishes that branch with the selected upstream; the popup closes, lists refresh and a small `Created <branch>` confirmation at the bottom of the usable area, clear of navigation, offers explicit Start and open while the child remains stopped and the source remains selected
- **AND** an existing local name is refused without reset and cached refs are not described as network-fresh

#### Scenario: Checked-out branch offers opening
- **WHEN** Git reports the requested branch is checked out elsewhere, including a race after validation
- **THEN** creation is refused without force and the existing checkout is offered for explicit open or registration

#### Scenario: Stale refs and failed fetch are recoverable
- **WHEN** the user requests fetch from a stale remote listing and authentication or network access fails
- **THEN** the error and stale state remain visible, no checkout is created, and the user can correct credentials and retry or explicitly use a displayed cached ref
