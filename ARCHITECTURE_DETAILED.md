# Notedly Architecture and Data Flow

This document provides a comprehensive, implementation-linked overview of the current architecture, data flow, and key responsibilities across the Notedly codebase.

## High-level system overview

- App type: Single Page Application (SPA) in the browser, built with vanilla JS and CSS.
- State and persistence: In-memory JS objects persisted to localStorage via a storage service.
- Navigation: Client-side routing using the History API.
- Theming: Central manager applies CSS variables and classes, persisted as a user setting.

## Key modules and responsibilities

### App lifecycle and composition

- [NotesApp()](src/app/NotesApp.js:12)
  - Bootstraps managers, sets up routes, applies theme, binds global error handlers and keyboard shortcuts.
  - Renders Dashboard or Editor based on the current route.

### Routing

- [Router()](src/managers/Router.js:6)
  - Register routes: [addRoute()](src/managers/Router.js:46)
  - Resolve and execute: [handleRoute()](src/managers/Router.js:137), [executeRoute()](src/managers/Router.js:177)
  - Navigation API: [navigate()](src/managers/Router.js:89), [replace()](src/managers/Router.js:114), [back()](src/managers/Router.js:121), [forward()](src/managers/Router.js:128)
  - Events: [router:loading], [router:change], [router:error]

### Storage

- [StorageManager()](src/managers/StorageManager.js:8)
  - Availability checks and initialization: [isStorageAvailable()](src/managers/StorageManager.js:53), [initializeStorage()](src/managers/StorageManager.js:35)
  - Notes CRUD: [getAllNotes()](src/managers/StorageManager.js:150), [getNote()](src/managers/StorageManager.js:165), [saveNote()](src/managers/StorageManager.js:180), [deleteNote()](src/managers/StorageManager.js:210)
  - Settings: [getSettings()](src/managers/StorageManager.js:303), [saveSettings()](src/managers/StorageManager.js:318)
  - Search: [searchNotes()](src/managers/StorageManager.js:276)
  - Backup/restore/export/import: [createBackup()](src/managers/StorageManager.js:333), [restoreFromBackup()](src/managers/StorageManager.js:359), [exportData()](src/managers/StorageManager.js:456), [importData()](src/managers/StorageManager.js:478)

### Theme

- [ThemeManager()](src/managers/ThemeManager.js:8)
  - Preference load/save: [loadThemePreference()](src/managers/ThemeManager.js:88), [saveThemePreference()](src/managers/ThemeManager.js:108)
  - Apply theme: [applyTheme()](src/managers/ThemeManager.js:176)
  - Toggle: [toggleTheme()](src/managers/ThemeManager.js:237)
  - Events: [onThemeChange()](src/managers/ThemeManager.js:389)

### Data model

- [Note](src/models/Note.js:6)
  - Validation: [validate()](src/models/Note.js:36)
  - Serialization: [toJSON()](src/models/Note.js:228), [fromJSON()](src/models/Note.js:250)

## Views and UI components

### Dashboard view

- [Dashboard()](src/views/Dashboard.js:15)
  - Load/filter/sort notes: [loadNotes()](src/views/Dashboard.js:505), [filterNotes()](src/views/Dashboard.js:526), [sortNotes()](src/views/Dashboard.js:574)
  - Render note cards: [renderNotes()](src/views/Dashboard.js:610)
  - Actions: open/edit/delete/favorite/archive with updates pushed to StorageManager

### Editor view

- [Editor()](src/views/Editor.js:17)
  - Load or create note: [loadNote()](src/views/Editor.js:106)
  - Render UI: [render()](src/views/Editor.js:129)
  - Choose editor type: [initializeEditor()](src/views/Editor.js:778)
  - Markdown editor: [initializeEasyMDE()](src/views/Editor.js:542)
  - Block editor: [initializeBlockEditor()](src/views/Editor.js:798)
  - Word counts, scroll sync, and preview orchestration: [updateWordCount()](src/views/Editor.js:1220), [setupScrollSync()](src/views/Editor.js:1153), [detachScrollSync()](src/views/Editor.js:1199), [ensurePreviewVisible()](src/views/Editor.js:981), [updateSideBySideCssState()](src/views/Editor.js:903)
  - Save logic: [saveNote()](src/views/Editor.js:1630) persists content + editorType and emits note:saved
  - Editor switching: [handleEditorTypeChange()](src/views/Editor.js:1270), [switchEditor()](src/views/Editor.js:1275)
  - Markdown rendering (for preview): [markdownToHtml()](src/views/Editor.js:1310)

### Components

- [Button](src/components/Button.js:6) — reusable button with variants; factories like [Button.primary()](src/components/Button.js:345)
- [Modal](src/components/Modal.js:8) — confirm/alert patterns via [Modal.confirm()](src/components/Modal.js:555)
- [NoteCard](src/components/NoteCard.js:6) — card UI for notes; displays created/updated dates
- [SearchBar](src/components/SearchBar.js:6) — debounced input + filter panel; delegates search to Dashboard

## Editors

### Markdown editor (EasyMDE)

- Configured in [initializeEasyMDE()](src/views/Editor.js:542)
- Toolbar covers headings, lists, links, images, code, hr, table and custom side-by-side action
- Preview and side-by-side col layout handled via EasyMDE classes and project CSS
- Scroll synchronization: [setupScrollSync()](src/views/Editor.js:1153)
- Theme update hook: [updateEasyMDETheme()](src/views/Editor.js:849)

### Block editor (Editor.js)

- Wrapper: [BlockEditor](src/editors/BlockEditor.js:17)
  - Initialize tools and instance: [init()](src/editors/BlockEditor.js:34)
  - JSON retrieval: [getValue()](src/editors/BlockEditor.js:131)
  - Markdown fallback to blocks: [\_markdownToBlocks()](src/editors/BlockEditor.js:191)
- Integrated via [initializeBlockEditor()](src/views/Editor.js:798)

## Application lifecycle and flows

### Startup

- Entry: [main.js](src/main.js:6) imports global CSS and [NotesApp singleton](src/app/NotesApp.js:431)
- [NotesApp.init()](src/app/NotesApp.js:23) initializes managers, routes ([setupRoutes()](src/app/NotesApp.js:75)), theme ([initializeTheme()](src/app/NotesApp.js:113)), error handling ([setupErrorHandling()](src/app/NotesApp.js:123)), and global shortcuts ([setupGlobalShortcuts()](src/app/NotesApp.js:170))
- [Router.start()](src/managers/Router.js:35) handles the initial route and view

### Navigation

- Call [router.navigate()](src/managers/Router.js:89) to change routes
- Router matches, executes handler ([executeRoute()](src/managers/Router.js:177)), emits [router:loading]/[router:change]

### Dashboard data flow

- Load: [loadNotes()](src/views/Dashboard.js:505) -> [StorageManager.getAllNotes()](src/managers/StorageManager.js:150)
- Search + filter + sort: [filterNotes()](src/views/Dashboard.js:526) (uses [searchNotes()](src/managers/StorageManager.js:276)) then [sortNotes()](src/views/Dashboard.js:574)
- Render: [renderNotes()](src/views/Dashboard.js:610)

### Editor data flow

- Construct + init: [NotesApp.showEditor()](src/app/NotesApp.js:229) -> [Editor.init()](src/views/Editor.js:44)
- Load/create note: [loadNote()](src/views/Editor.js:106)
- Initialize editor type: [initializeEditor()](src/views/Editor.js:778)
- Save: [saveNote()](src/views/Editor.js:1630) -> [StorageManager.saveNote()](src/managers/StorageManager.js:180) -> emits [note:saved]

### Theme flow

- On toggle: [ThemeManager.toggleTheme()](src/managers/ThemeManager.js:237) -> [applyTheme()](src/managers/ThemeManager.js:176)
- Views listen via [onThemeChange()](src/managers/ThemeManager.js:389) and update local styling (e.g., [updateEasyMDETheme()](src/views/Editor.js:849))

## Events overview

- Router
  - [router:loading]: [showLoading()](src/managers/Router.js:358), [hideLoading()](src/managers/Router.js:366)
  - [router:change]: [emitRouteChange()](src/managers/Router.js:395)
  - [router:error]: [showError()](src/managers/Router.js:380)
- Theme
  - [theme:theme-changed]: [emitThemeEvent()](src/managers/ThemeManager.js:369)
- Notes
  - [note:saved]: emitted in [Editor.saveNote()](src/views/Editor.js:1689)

## Data model and persistence

- Note lifecycle
  - Creation: [new Note()](src/models/Note.js:6)
  - Update: Editor mutates in-memory fields via user input and [saveNote()](src/views/Editor.js:1630)
  - Serialization: [Note.toJSON()](src/models/Note.js:228)
  - Persistence: [StorageManager.saveNote()](src/managers/StorageManager.js:180)
- Settings lifecycle
  - Load and merge defaults: [getSettings()](src/managers/StorageManager.js:303)
  - Apply and store: [ThemeManager.applyTheme()](src/managers/ThemeManager.js:176), [saveThemePreference()](src/managers/ThemeManager.js:108)

## Error handling and resilience

- Global handlers in [main.js](src/main.js:39) and [NotesApp.setupErrorHandling()](src/app/NotesApp.js:123)
- Router internal error reporting with [router:error] events ([handleError()](src/managers/Router.js:271))
- Storage operations wrapped in try/catch with quota checks

## Security considerations

- localStorage is not suitable for secrets; only store non-sensitive data
- Markdown rendering via regex ([markdownToHtml()](src/views/Editor.js:1310)) is not a sanitizer; adopt a secure parser + sanitizer if ingesting untrusted content (e.g., marked + DOMPurify)

## Performance notes

- Editor forces CodeMirror refresh after mount to ensure correct measurements
- Client-side search over localStorage; consider indexing/pagination for large datasets

## Extensibility hooks

- Routes: [Router.addRoute()](src/managers/Router.js:46)
- Themes: [ThemeManager.addTheme()](src/managers/ThemeManager.js:311)
- Editors: extend [BlockEditor.init()](src/editors/BlockEditor.js:34) tools or add a new wrapper and integrate into [initializeEditor()](src/views/Editor.js:778)
- Storage: add typed CRUD on new entities following [StorageManager](src/managers/StorageManager.js:8) and model patterns like [Note](src/models/Note.js:6)

## Known unused or deprecated modules/files (cleanup inventory)

- [src/editors/MarkdownEditor.js](src/editors/MarkdownEditor.js:1) — unused; replaced by EasyMDE + BlockEditor
- [src/utils/ValidationUtils.js](src/utils/ValidationUtils.js:6) — unused
- [src/utils/SearchEngine.js](src/utils/SearchEngine.js:8) — unused (Dashboard uses [StorageManager.searchNotes()](src/managers/StorageManager.js:276))
- CSS typos: .EasyMDEDEContainer selectors ([src/style.css](src/style.css:867), [src/style.css](src/style.css:1099)) — unused; safe to remove

## Primary user flows (step-by-step)

### Create a note

1. User clicks “New Note” (Dashboard) -> [NotesApp.showEditor()](src/app/NotesApp.js:229)
2. [Editor.loadNote()](src/views/Editor.js:106) creates new Note
3. [initializeEditor()](src/views/Editor.js:778) defaults to Markdown
4. User edits; [saveNote()](src/views/Editor.js:1630) persists via [StorageManager.saveNote()](src/managers/StorageManager.js:180) and emits [note:saved]

### Edit a note in Block editor

1. User selects “Block” from editor type dropdown -> [handleEditorTypeChange()](src/views/Editor.js:1270)
2. [switchEditor()](src/views/Editor.js:1275) tears down existing and [initializeBlockEditor()](src/views/Editor.js:798)
3. [saveNote()](src/views/Editor.js:1630) saves JSON string content and sets editorType='block'

### Search and filter notes

1. User types in [SearchBar](src/components/SearchBar.js:6) -> Dashboard receives callbacks
2. [filterNotes()](src/views/Dashboard.js:526) uses [StorageManager.searchNotes()](src/managers/StorageManager.js:276) + filters/tags/archived/favorites
3. [sortNotes()](src/views/Dashboard.js:574) orders results and [renderNotes()](src/views/Dashboard.js:610) displays them

### Theme toggling

1. User toggles theme -> [ThemeManager.toggleTheme()](src/managers/ThemeManager.js:237)
2. [applyTheme()](src/managers/ThemeManager.js:176) sets CSS variables and classes
3. Views listen via [onThemeChange()](src/managers/ThemeManager.js:389) and adjust any editor-specific UI

## Recommended future improvements

- Security: adopt a robust markdown parser with sanitization
- Search: integrate or remove the unused [SearchEngine](src/utils/SearchEngine.js:8); add fuzzy search/indexing if needed
- CSS: remove typo selectors and deduplicate where possible
- Tests: unit tests for StorageManager, Note validation, and conversion paths
- Performance: pagination/virtualization for large datasets in Dashboard

---

Maintained for the current source tree as of this document creation. Update paths/line numbers as the code evolves to keep this document accurate.
