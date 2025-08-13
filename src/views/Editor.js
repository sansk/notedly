/**
 * Editor View for Notedly Application
 * Provides editing interface for notes with EasyMDE markdown editor
 */

import EasyMDE from "easymde";
import "easymde/dist/easymde.min.css";
import storageManager from "../managers/StorageManager.js";
import router from "../managers/Router.js";
import themeManager from "../managers/ThemeManager.js";
import Button from "../components/Button.js";
import Modal from "../components/Modal.js";
import Note from "../models/Note.js";

import BlockEditor from "../editors/BlockEditor.js";

export class Editor {
  constructor(noteId = null) {
    this.noteId = noteId;
    this.note = null;
    this.element = null;
    this.headerContainer = null;
    this.editorContainer = null;
    this.titleInput = null;
    this.categorySelect = null;
    this.tagsInput = null;
    this.editorTypeSelect = null;
    this.wordCountDisplay = null;
    this.easyMDE = null;
    this.blockEditor = null;

    this.autoSaveTimer = null;
    this.autoSaveInterval = 30000; // 30 seconds
    this.hasUnsavedChanges = false;
    this.lastSavedContent = "";
    // Track preview state we control via toolbar toggle to keep UI consistent
    // Don't call init() in constructor - let it be called externally
  }

  /**
   * Initialize the editor
   * Ensures the editor element is mounted before initializing EasyMDE
   */
  async init() {
    try {
      await this.loadNote();

      // Render element if not already created
      if (!this.element) {
        this.render();
      }

      // If not mounted yet, mount into #app to avoid sizing/preview issues
      if (!document.body.contains(this.element)) {
        const appContainer = document.getElementById("app");
        if (appContainer) {
          appContainer.innerHTML = "";
          appContainer.appendChild(this.element);
        }
      }

      // Proceed with post-mount initialization
      await this.initAfterMount();
    } catch (error) {
      console.error("Editor initialization failed:", error);
      throw error;
    }
  }

  /**
   * Complete initialization steps that require the element to be mounted
   */
  async initAfterMount() {
    try {
      // Ensure DOM is fully ready before binding events
      await new Promise((resolve) => {
        if (document.readyState === "complete") {
          resolve();
        } else {
          window.addEventListener("load", resolve, { once: true });
        }
      });

      // Additional safety check - wait for next tick
      await new Promise((resolve) => setTimeout(resolve, 50));

      this.initializeEditor();

      // Wait for EasyMDE to be fully initialized before populating
      await new Promise((resolve) => setTimeout(resolve, 100));

      // Now populate the editor with note data
      this.populateEditor();

      this.bindEvents();
      this.startAutoSave();
    } catch (error) {
      console.error("Editor post-mount initialization failed:", error);
      throw error;
    }
  }

  /**
   * Load note from storage or create new one
   */
  async loadNote() {
    if (this.noteId) {
      this.note = storageManager.getNote(this.noteId);
      if (!this.note) {
        // Note not found, redirect to dashboard
        router.navigate("/");
        return;
      }
    } else {
      // Create new note
      this.note = new Note({
        title: "Untitled Note",
        content: "",
        category: "personal",
      });
    }

    this.lastSavedContent = JSON.stringify(this.note.toJSON());
  }

  /**
   * Render the editor interface
   */
  render() {
    this.element = document.createElement("div");
    this.element.className =
      "editor h-screen bg-gray-50 dark:bg-gray-900 flex flex-col overflow-hidden";

    // Create dashboard-style header
    this.headerContainer = this.createDashboardHeader();
    this.element.appendChild(this.headerContainer);

    // Create main content container matching header width
    const mainContent = document.createElement("main");
    mainContent.className =
      "container mx-auto px-4 flex-1 flex flex-col overflow-hidden";

    // Create editor navigation bar
    const editorNav = this.createEditorNavigation();
    mainContent.appendChild(editorNav);

    // Create metadata toolbar
    const metadataToolbar = this.createMetadataToolbar();
    mainContent.appendChild(metadataToolbar);

    // Create EasyMDE editor container
    this.editorContainer = this.createEasyMDEContainer();
    mainContent.appendChild(this.editorContainer);

    this.element.appendChild(mainContent);

    return this.element;
  }

  /**
   * Create dashboard-style header for editor
   * @returns {HTMLElement} Header element
   */
  createDashboardHeader() {
    const header = document.createElement("header");
    header.className = [
      "bg-white",
      "dark:bg-gray-800",
      "shadow-sm",
      "border-b",
      "border-gray-200",
      "dark:border-gray-700",
    ].join(" ");

    const container = document.createElement("div");
    container.className = "container mx-auto px-4 py-4";

    const headerContent = document.createElement("div");
    headerContent.className = "flex items-center justify-between";

    // Logo and title
    const logoContainer = document.createElement("div");
    logoContainer.className = "flex items-center gap-3";

    const logo = document.createElement("div");
    logo.className =
      "w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center";
    logo.innerHTML = '<span class="text-white font-bold text-lg">N</span>';

    const title = document.createElement("h1");
    title.className = "text-2xl font-bold text-gray-900 dark:text-white";
    title.textContent = "Notedly";

    logoContainer.appendChild(logo);
    logoContainer.appendChild(title);

    // Actions
    const actionsContainer = document.createElement("div");
    actionsContainer.className = "flex items-center gap-3";

    // Theme toggle
    const themeToggle = this.createThemeToggle();
    actionsContainer.appendChild(themeToggle);

    // Back to dashboard button
    const backButton = Button.secondary(
      "Back to Dashboard",
      () => {
        this.handleBack();
      },
      {
        icon: `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
      </svg>`,
      }
    );
    actionsContainer.appendChild(backButton.getElement());

    headerContent.appendChild(logoContainer);
    headerContent.appendChild(actionsContainer);
    container.appendChild(headerContent);
    header.appendChild(container);

    return header;
  }

  /**
   * Create theme toggle button
   * @returns {HTMLElement} Theme toggle button
   */
  createThemeToggle() {
    const button = document.createElement("button");
    button.className = [
      "p-2",
      "rounded-lg",
      "text-gray-500",
      "hover:text-gray-700",
      "hover:bg-gray-100",
      "dark:text-gray-400",
      "dark:hover:text-gray-200",
      "dark:hover:bg-gray-700",
      "transition-colors",
      "duration-200",
    ].join(" ");

    const updateIcon = () => {
      const isDark = themeManager.isDarkTheme();
      button.innerHTML = isDark
        ? `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path>
           </svg>`
        : `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path>
           </svg>`;
      button.title = isDark ? "Switch to light mode" : "Switch to dark mode";
    };

    updateIcon();

    button.addEventListener("click", () => {
      themeManager.toggleTheme();
      updateIcon();
      this.updateEasyMDETheme();
    });

    // Listen for theme changes
    themeManager.onThemeChange(() => {
      updateIcon();
      this.updateEasyMDETheme();
    });

    return button;
  }

  /**
   * Create editor navigation bar
   * @returns {HTMLElement} Navigation element
   */
  createEditorNavigation() {
    const nav = document.createElement("div");
    nav.className = "flex items-center justify-between mb-4 mt-6";

    // Left side - title input
    const leftSide = document.createElement("div");
    leftSide.className = "flex-1 min-w-0 mr-4";

    this.titleInput = document.createElement("input");
    this.titleInput.type = "text";
    this.titleInput.className = [
      "text-2xl",
      "font-bold",
      "bg-transparent",
      "border-none",
      "outline-none",
      "text-gray-900",
      "dark:text-white",
      "placeholder-gray-500",
      "dark:placeholder-gray-400",
      "w-full",
    ].join(" ");
    this.titleInput.placeholder = "Note title...";
    leftSide.appendChild(this.titleInput);

    // Right side - actions
    const rightSide = document.createElement("div");
    rightSide.className = "flex items-center gap-3";

    // Save status indicator
    const saveStatus = document.createElement("span");
    saveStatus.className =
      "save-status text-sm text-gray-500 dark:text-gray-400";
    saveStatus.textContent = "Saved";
    rightSide.appendChild(saveStatus);

    // Delete button (only show for existing notes)
    if (this.noteId) {
      const deleteButton = Button.danger(
        "Delete",
        () => {
          this.deleteNote();
        },
        {
          icon: `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1-1H8a1 1 0 00-1 1v3M4 7h16"></path>
        </svg>`,
        }
      );
      rightSide.appendChild(deleteButton.getElement());
    }

    // Save button
    const saveButton = Button.primary("Save", () => {
      this.saveNote();
    });
    rightSide.appendChild(saveButton.getElement());

    nav.appendChild(leftSide);
    nav.appendChild(rightSide);

    return nav;
  }

  /**
   * Create metadata toolbar for category and tags
   * @returns {HTMLElement} Metadata toolbar element
   */
  createMetadataToolbar() {
    const toolbar = document.createElement("div");
    toolbar.className = [
      "bg-white",
      "dark:bg-gray-800",
      "border",
      "border-gray-200",
      "dark:border-gray-700",
      "rounded-lg",
      "p-3",
      "mb-4",
      "shadow-sm",
    ].join(" ");

    const toolbarContent = document.createElement("div");
    toolbarContent.className = "flex flex-wrap items-center gap-4";

    // Category selector
    const categorySection = document.createElement("div");
    categorySection.className = "flex items-center gap-2";

    const categoryLabel = document.createElement("label");
    categoryLabel.className =
      "text-sm font-medium text-gray-700 dark:text-gray-300";
    categoryLabel.textContent = "Category:";

    this.categorySelect = document.createElement("select");
    this.categorySelect.className = [
      "px-3",
      "py-2",
      "bg-white",
      "dark:bg-gray-700",
      "border",
      "border-gray-300",
      "dark:border-gray-600",
      "rounded",
      "text-sm",
      "text-gray-900",
      "dark:text-white",
    ].join(" ");

    const categories = [
      { value: "work", text: "Work" },
      { value: "personal", text: "Personal" },
      { value: "ideas", text: "Ideas" },
      { value: "research", text: "Research" },
    ];

    categories.forEach((category) => {
      const option = document.createElement("option");
      option.value = category.value;
      option.textContent = category.text;
      this.categorySelect.appendChild(option);
    });

    categorySection.appendChild(categoryLabel);
    categorySection.appendChild(this.categorySelect);

    // Tags input
    const tagsSection = document.createElement("div");
    tagsSection.className = "flex items-center gap-2 flex-1";

    const tagsLabel = document.createElement("label");
    tagsLabel.className =
      "text-sm font-medium text-gray-700 dark:text-gray-300";
    tagsLabel.textContent = "Tags:";

    this.tagsInput = document.createElement("input");
    this.tagsInput.type = "text";
    this.tagsInput.placeholder = "Tags (comma separated)";
    this.tagsInput.className = [
      "px-3",
      "py-2",
      "bg-white",
      "dark:bg-gray-700",
      "border",
      "border-gray-300",
      "dark:border-gray-600",
      "rounded",
      "text-sm",
      "text-gray-900",
      "dark:text-white",
      "placeholder-gray-500",
      "dark:placeholder-gray-400",
      "flex-1",
      "min-w-0",
    ].join(" ");

    tagsSection.appendChild(tagsLabel);
    tagsSection.appendChild(this.tagsInput);

    // Editor type dropdown (custom implementation for better control)
    const editorTypeSection = document.createElement("div");
    editorTypeSection.className = "flex items-center gap-2";

    const editorTypeLabel = document.createElement("label");
    editorTypeLabel.className =
      "text-sm font-medium text-gray-700 dark:text-gray-300";
    editorTypeLabel.textContent = "Editor:";

    // Create custom dropdown container
    const dropdownContainer = document.createElement("div");
    dropdownContainer.className = "relative";

    // Create the display button
    this.editorTypeDisplay = document.createElement("button");
    this.editorTypeDisplay.type = "button";
    this.editorTypeDisplay.className = [
      "px-3",
      "py-2",
      "bg-white",
      "dark:bg-gray-700",
      "border",
      "border-gray-300",
      "dark:border-gray-600",
      "rounded",
      "text-sm",
      "text-gray-900",
      "dark:text-white",
      "flex",
      "items-center",
      "justify-between",
      "min-w-[100px]",
      "hover:bg-gray-50",
      "dark:hover:bg-gray-600",
      "focus:outline-none",
      "focus:ring-2",
      "focus:ring-blue-500",
    ].join(" ");

    // Create dropdown arrow
    const dropdownArrow = document.createElement("span");
    dropdownArrow.className = "ml-2 text-gray-400";
    dropdownArrow.innerHTML = "▼";

    // Create dropdown menu
    this.editorTypeMenu = document.createElement("div");
    this.editorTypeMenu.className = [
      "absolute",
      "top-full",
      "left-0",
      "right-0",
      "mt-1",
      "bg-white",
      "dark:bg-gray-700",
      "border",
      "border-gray-300",
      "dark:border-gray-600",
      "rounded",
      "shadow-lg",
      "z-50",
      "hidden",
    ].join(" ");

    const editorTypes = [
      { value: "markdown", text: "Markdown" },
      { value: "block", text: "Block" },
    ];

    // Create menu options
    this.editorTypeOptions = {};
    editorTypes.forEach((type) => {
      const option = document.createElement("button");
      option.type = "button";
      option.className = [
        "w-full",
        "px-3",
        "py-2",
        "text-left",
        "text-sm",
        "text-gray-900",
        "dark:text-white",
        "hover:bg-gray-100",
        "dark:hover:bg-gray-600",
        "focus:outline-none",
        "focus:bg-gray-100",
        "dark:focus:bg-gray-600",
      ].join(" ");
      option.textContent = type.text;
      option.dataset.value = type.value;

      this.editorTypeOptions[type.value] = option;
      this.editorTypeMenu.appendChild(option);
    });

    // Assemble the dropdown
    this.editorTypeDisplay.appendChild(document.createTextNode("Markdown"));
    this.editorTypeDisplay.appendChild(dropdownArrow);
    dropdownContainer.appendChild(this.editorTypeDisplay);
    dropdownContainer.appendChild(this.editorTypeMenu);

    editorTypeSection.appendChild(editorTypeLabel);
    editorTypeSection.appendChild(dropdownContainer);

    // Store current value for compatibility
    this.currentEditorType = "markdown";

    // Word count display
    const wordCountSection = document.createElement("div");
    wordCountSection.className = "flex items-center gap-2";

    this.wordCountDisplay = document.createElement("span");
    this.wordCountDisplay.className =
      "text-sm text-gray-600 dark:text-gray-400 font-mono";
    this.wordCountDisplay.textContent = "0 words";

    wordCountSection.appendChild(this.wordCountDisplay);

    toolbarContent.appendChild(categorySection);
    toolbarContent.appendChild(tagsSection);
    toolbarContent.appendChild(editorTypeSection);
    toolbarContent.appendChild(wordCountSection);
    toolbar.appendChild(toolbarContent);

    return toolbar;
  }

  /**
   * Create EasyMDE container
   * @returns {HTMLElement} Editor container element
   */
  createEasyMDEContainer() {
    const container = document.createElement("div");
    container.className = "flex-1 flex flex-col overflow-hidden min-h-0";

    const editorWrapper = document.createElement("div");
    editorWrapper.className = [
      "bg-white",
      "dark:bg-gray-800",
      "border",
      "border-gray-200",
      "dark:border-gray-700",
      "rounded-lg",
      "shadow-sm",
      "flex-1",
      "flex",
      "flex-col",
      "overflow-hidden",
      "min-h-0",
    ].join(" ");

    // Create textarea for EasyMDE
    const textarea = document.createElement("textarea");
    textarea.id = "easymde-editor";
    textarea.className = "hidden"; // EasyMDE will replace this
    editorWrapper.appendChild(textarea);

    // Create holder for Block Editor (Editor.js)
    const blockHolder = document.createElement("div");
    blockHolder.id = "block-editor-holder";
    blockHolder.style.display = "none";
    blockHolder.className = "flex-1 min-h-0";
    editorWrapper.appendChild(blockHolder);

    container.appendChild(editorWrapper);

    return container;
  }

  /**
   * Initialize EasyMDE editor
   */
  initializeEasyMDE() {
    try {
      const textarea = this.editorContainer.querySelector("#easymde-editor");
      // Ensure block editor holder is hidden when using markdown editor
      const blockHolder = this.editorContainer.querySelector(
        "#block-editor-holder"
      );
      if (blockHolder) blockHolder.style.display = "none";
      // Make sure source textarea is visible for EasyMDE hydration
      if (textarea) textarea.style.display = "";

      if (!textarea) {
        console.error("EasyMDE textarea not found");
        return;
      }

      // Set initial content in textarea before EasyMDE initialization
      const initialContent = this.note?.content || "";
      if (initialContent) {
        textarea.value = initialContent;
        console.log(
          "Setting textarea value:",
          initialContent.substring(0, 100) + "..."
        );
      }

      this.easyMDE = new EasyMDE({
        element: textarea,
        autofocus: true,
        autosave: {
          enabled: false, // Disable EasyMDE autosave, we handle it ourselves
          uniqueId: this.noteId || "new-note",
          delay: 10000,
        },
        blockStyles: {
          bold: "**",
          italic: "*",
        },
        forceSync: true,
        hideIcons: ["guide", "fullscreen"],
        indentWithTabs: false,
        initialValue: initialContent,
        insertTexts: {
          horizontalRule: ["", "\n\n-----\n\n"],
          image: ["![](http://", ")"],
          link: ["[", "](http://)"],
          table: [
            "",
            "\n\n| Column 1 | Column 2 | Column 3 |\n| -------- | -------- | -------- |\n| Text     | Text     | Text     |\n\n",
          ],
        },
        lineWrapping: true,
        minHeight: "400px",
        maxHeight: "800px",
        parsingConfig: {
          allowAtxHeaderWithoutSpace: true,
          strikethrough: false,
          underscoresBreakWords: true,
        },
        placeholder: "Start writing your note...",
        previewRender: (plainText) => {
          return this.markdownToHtml(plainText);
        },
        promptURLs: true,
        renderingConfig: {
          singleLineBreaks: false,
          codeSyntaxHighlighting: true,
        },
        shortcuts: {
          drawTable: "Cmd-Alt-T",
          toggleBlockquote: "Cmd-'",
          toggleBold: "Cmd-B",
          toggleCodeBlock: "Cmd-Alt-C",
          toggleFullScreen: null,
          toggleHeadingBigger: "Cmd-H",
          toggleHeadingSmaller: "Cmd-Shift-H",
          toggleItalic: "Cmd-I",
          toggleOrderedList: "Cmd-Alt-L",
          togglePreview: null,
          toggleSideBySide: "F9",
          toggleStrikethrough: "Cmd-Alt-S",
          toggleUnorderedList: "Cmd-L",
        },
        sideBySideFullscreen: false,
        spellChecker: false,
        status: [
          "autosave",
          "lines",
          "words",
          "cursor",
          {
            className: "keystrokes",
            defaultValue: (el) => {
              el.innerHTML = "0";
            },
            onUpdate: (el) => {
              // Guard against early calls during EasyMDE construction
              let length = 0;
              try {
                if (this.easyMDE && typeof this.easyMDE.value === "function") {
                  length = this.easyMDE.value().length;
                } else {
                  const fallback =
                    this.editorContainer?.querySelector("#easymde-editor");
                  length = fallback?.value?.length || 0;
                }
              } catch (_) {
                length = 0;
              }
              el.innerHTML = length + " characters";
            },
          },
        ],
        styleSelectedText: true,
        syncSideBySidePreviewScroll: true,
        tabSize: 4,
        theme: themeManager.isDarkTheme() ? "dark" : "default",
        toolbar: [
          "bold",
          "italic",
          "strikethrough",
          "|",
          "heading-1",
          "heading-2",
          "heading-3",
          "|",
          "quote",
          "unordered-list",
          "ordered-list",
          "|",
          "link",
          "image",
          "table",
          "|",
          "code",
          "horizontal-rule",
          "|",
          {
            name: "side-by-side",
            action: (editor) => {
              editor.toggleSideBySide();
              // Ensure the wrapper reflects side-by-side state for CSS layout
              setTimeout(() => {
                try {
                  const wrapper =
                    this.editorContainer?.querySelector(".EasyMDEContainer");
                  const previewSide = wrapper?.querySelector(
                    ".editor-preview-side"
                  );
                  const isActive = !!(
                    previewSide &&
                    previewSide.classList.contains("editor-preview-active-side")
                  );
                  if (wrapper) {
                    wrapper.classList.toggle("side-by-side", isActive);
                  }
                } catch (_) {}
                // Make sure preview content is rendered when activating split view
                this.refreshSideBySideContent();
                this.setupScrollSync();
                this.ensureEditorVisible();
              }, 0);
            },
            className: "fa fa-columns",
            title: "Toggle Side by Side (F9)",
          },
        ],
        toolbarTips: true,
      });

      // Listen for changes
      this.easyMDE.codemirror.on("change", () => {
        this.markAsChanged();
        this.updateWordCount();
        // Keep side-by-side preview content in sync with the editor
        try {
          const wrapper =
            this.editorContainer?.querySelector(".EasyMDEContainer");
          const preview = wrapper?.querySelector(".editor-preview-side");
          if (
            preview &&
            preview.classList.contains("editor-preview-active-side")
          ) {
            const val = this.easyMDE?.value ? this.easyMDE.value() : "";
            preview.innerHTML = this.markdownToHtml(val);
          }
        } catch (_) {}
      });

      // Ensure editor is ready and refresh display
      this.easyMDE.codemirror.on("ready", () => {
        console.log("CodeMirror ready, setting content again");
        if (this.note?.content) {
          this.easyMDE.value(this.note.content);
          console.log(
            "Content set in ready event:",
            this.note.content.substring(0, 100) + "..."
          );
        }
        this.easyMDE.codemirror.refresh();
        this.updateWordCount();
      });

      // Force content setting after initialization
      setTimeout(() => {
        if (this.note?.content && this.easyMDE) {
          console.log("Force setting content after timeout");
          this.easyMDE.value(this.note.content);
          this.easyMDE.codemirror.refresh();
          this.updateWordCount();
        }
      }, 100);

      // Apply initial theme
      this.updateEasyMDETheme();

      // Observe side-by-side state changes so CSS layout and scroll sync stay in sync
      setTimeout(() => {
        try {
          this.attachSideBySideObserver();
          this.updateSideBySideCssState();
        } catch (_) {}
      }, 0);

      console.log(
        "EasyMDE initialized successfully with content:",
        this.note?.content?.substring(0, 50) + "..."
      );
    } catch (error) {
      console.error("Failed to initialize EasyMDE:", error);
    }
  }

  /**
   * Initialize appropriate editor based on note/editor selection.
   */
  async initializeEditor() {
    const type = this.note?.editorType || this.currentEditorType || "markdown";

    // Update custom dropdown display
    this.setEditorTypeDisplay(type);

    if (type === "block") {
      await this.initializeBlockEditor();
    } else {
      await this.initializeEasyMDE();
    }
  }

  /**
   * Initialize Block Editor (Editor.js)
   */
  async initializeBlockEditor() {
    try {
      const holder = this.editorContainer.querySelector("#block-editor-holder");
      const textarea = this.editorContainer.querySelector("#easymde-editor");
      if (!holder) {
        console.error("Block editor holder not found");
        return;
      }

      // Capture current markdown (prefer live editor value, then textarea, then note)
      const currentMarkdown =
        (this.easyMDE && typeof this.easyMDE.value === "function"
          ? this.easyMDE.value()
          : "") ||
        (textarea && textarea.value) ||
        this.note?.content ||
        "";

      // Update note content with current markdown before switching
      if (this.note && currentMarkdown !== this.note.content) {
        this.note.content = currentMarkdown;
        this.note.editorType = "block"; // Update editor type
        console.log("Updated note content before switching to block editor");
      }

      // Ensure EasyMDE is destroyed/hidden
      if (this.easyMDE) {
        this.detachScrollSync();
        this.easyMDE.toTextArea();
        this.easyMDE = null;
      }
      // Show holder and hide textarea
      holder.style.display = "block";
      if (textarea) textarea.style.display = "none";

      // Lazy create and init wrapper
      if (!this.blockEditor) {
        this.blockEditor = new BlockEditor(holder, {
          // Seed with latest markdown so it converts to blocks
          initialData: currentMarkdown,
          onChange: () => {
            this.markAsChanged();
            this.updateWordCount();
          },
        });
        await this.blockEditor.init();
      } else {
        // Re-render using most up-to-date source
        await this.blockEditor.setValue(currentMarkdown);
      }
    } catch (error) {
      console.error("Failed to initialize Block Editor:", error);
    }
  }

  /**
   * Update EasyMDE theme based on current theme
   */
  updateEasyMDETheme() {
    if (!this.easyMDE) return;

    const isDark = themeManager.isDarkTheme();
    const editorElement = this.easyMDE.codemirror.getWrapperElement();

    if (isDark) {
      editorElement.classList.add("editor-dark");
      editorElement.classList.remove("editor-light");
    } else {
      editorElement.classList.add("editor-light");
      editorElement.classList.remove("editor-dark");
    }
  }

  /**
   * Ensure CodeMirror lays out and renders content without needing a user click
   */
  ensureEditorVisible() {
    if (!this.easyMDE) return;
    const cm = this.easyMDE.codemirror;
    // Force multiple refresh cycles to guarantee proper measurement in all cases
    cm.refresh();
    requestAnimationFrame(() => cm.refresh());
  }

  /**
   * Compute a sensible viewport height for preview when CodeMirror scroller
   * is not yet measured or returns 0. Falls back to wrapper height or 400px.
   */
  getEditorViewportHeight() {
    try {
      if (this.easyMDE && this.easyMDE.codemirror) {
        const scroller = this.easyMDE.codemirror.getScrollerElement();
        const h = scroller ? scroller.clientHeight : 0;
        if (h && h > 50) return h;
      }
    } catch (_) {}

    try {
      const wrapper = this.editorContainer?.querySelector(".EasyMDEContainer");
      const wh = wrapper ? wrapper.clientHeight : 0;
      if (wh && wh > 50) return wh;
    } catch (_) {}

    return 400; // safe default
  }

  // (removed duplicate ensurePreviewVisible definition - consolidated below)

  /**
   * Reflect EasyMDE side-by-side state onto the wrapper for CSS and wire scroll sync.
   * Ensures preview pane appears to the right and scroll is synchronized.
   */
  updateSideBySideCssState() {
    try {
      const wrapper = this.editorContainer?.querySelector(".EasyMDEContainer");
      if (!wrapper) return;
      const previewSide = wrapper.querySelector(".editor-preview-side");
      const isActive = !!(
        previewSide &&
        previewSide.classList.contains("editor-preview-active-side")
      );

      // Toggle a CSS hook class so our CSS can lay out 50/50 reliably.
      wrapper.classList.toggle("side-by-side", isActive);

      // Wire or tear down scroll sync on state transitions
      if (this._sideBySideActive !== isActive) {
        this._sideBySideActive = isActive;
        if (isActive) {
          this.setupScrollSync();
          this.ensureEditorVisible();
        } else {
          this.detachScrollSync();
          this.ensureEditorVisible();
        }
      }
    } catch (_) {}
  }

  /**
   * Attach a MutationObserver to detect side-by-side preview activation/deactivation,
   * including cases triggered by the keyboard shortcut (F9).
   */
  attachSideBySideObserver() {
    try {
      const wrapper = this.editorContainer?.querySelector(".EasyMDEContainer");
      if (!wrapper) return;

      // Reuse existing observer if present
      if (this._sideObserver) {
        try {
          this._sideObserver.disconnect();
        } catch (_) {}
      }

      const observer = new MutationObserver(() => {
        this.updateSideBySideCssState();
      });

      observer.observe(wrapper, {
        attributes: true,
        attributeFilter: ["class"],
        childList: true,
        subtree: true,
      });

      this._sideObserver = observer;
      // Perform an initial sync
      this.updateSideBySideCssState();
    } catch (_) {}
  }

  /**
   * Ensure content is present in the side-by-side preview when active.
   */
  refreshSideBySideContent() {
    try {
      const wrapper = this.editorContainer?.querySelector(".EasyMDEContainer");
      const preview = wrapper?.querySelector(".editor-preview-side");
      if (preview && preview.classList.contains("editor-preview-active-side")) {
        const val = this.easyMDE?.value ? this.easyMDE.value() : "";
        preview.innerHTML = this.markdownToHtml(val);
      }
    } catch (_) {}
  }

  /**
   * Make sure the normal preview (non-side-by-side) is visible and rendered,
   * and hide/show the CodeMirror surface accordingly.
   */
  ensurePreviewVisible() {
    if (!this.editorContainer) return;

    const wrapper = this.editorContainer.querySelector(".EasyMDEContainer");
    if (!wrapper) return;

    const cm = wrapper.querySelector(".CodeMirror");
    const side = wrapper.querySelector(".editor-preview-side");
    const preview = wrapper.querySelector(".editor-preview");

    const isSideActive =
      side && side.classList.contains("editor-preview-active-side");

    if (!isSideActive && preview) {
      // Rely on the canonical EasyMDE class for visibility
      const shouldBeVisible = preview.classList.contains(
        "editor-preview-active"
      );

      if (shouldBeVisible) {
        // Populate if empty
        if (!preview.innerHTML || preview.innerHTML.trim() === "") {
          try {
            const val =
              this.easyMDE && typeof this.easyMDE.value === "function"
                ? this.easyMDE.value()
                : this.editorContainer?.querySelector("#easymde-editor")
                    ?.value || "";
            preview.innerHTML = this.markdownToHtml(val);
          } catch (_) {}
        }
        // Show and make it scrollable within the editor viewport
        preview.style.display = "block";
        preview.style.overflowY = "auto";
        const h = this.getEditorViewportHeight();
        preview.style.maxHeight = h + "px";
        // Hide editor content surface only while preview is active
        if (cm) cm.style.display = "none";
      } else {
        // Hide preview and restore editor
        preview.style.display = "none";
        preview.style.overflowY = "";
        preview.style.maxHeight = "";
        if (cm) cm.style.display = "";
      }
    }
  }

  /**
   * Force re-render of preview content when preview is active.
   */
  catch(_) {}

  /**
   * Deterministic toolbar-controlled preview toggle that doesn't rely
   * on EasyMDE's internal toggle state. Keeps toolbar clickable and
   * ensures either CodeMirror or Preview is visible (never neither).
   */
  togglePreviewUI() {
    if (!this.editorContainer) return;
    const wrapper = this.editorContainer.querySelector(".EasyMDEContainer");
    if (!wrapper) return;

    // Ensure a preview node exists
    let preview = wrapper.querySelector(".editor-preview");
    if (!preview) {
      preview = document.createElement("div");
      preview.className = "editor-preview";
      wrapper.appendChild(preview);
    }

    const cm = wrapper.querySelector(".CodeMirror");

    this._isPreviewActive = !this._isPreviewActive;

    if (this._isPreviewActive) {
      // Activate preview
      try {
        const val =
          this.easyMDE && typeof this.easyMDE.value === "function"
            ? this.easyMDE.value()
            : this.editorContainer?.querySelector("#easymde-editor")?.value ||
              "";
        preview.innerHTML = this.markdownToHtml(val);
      } catch (_) {}

      preview.classList.add("editor-preview-active");
      preview.style.display = "block";
      preview.style.overflowY = "auto";

      // Robust height so preview never collapses
      let h = 0;
      try {
        const scroller = this.easyMDE?.codemirror?.getScrollerElement?.();
        h = scroller?.clientHeight || 0;
      } catch (_) {}
      if (!h || h < 50) h = wrapper.clientHeight || 0;
      if (!h || h < 50) h = this.editorContainer.clientHeight || 0;
      if (!h || h < 50) h = 400;
      preview.style.maxHeight = h + "px";

      // Hide the editor surface only while preview is active
      if (cm) cm.style.display = "none";

      // Finalize layout
      this.ensurePreviewVisible();
    } else {
      // Deactivate preview
      preview.classList.remove("editor-preview-active");
      preview.style.display = "none";
      preview.style.overflowY = "";
      preview.style.maxHeight = "";
      if (cm) cm.style.display = "";
      // Refresh editor for correct sizing after being hidden
      this.ensureEditorVisible();
    }
  }

  /**
   * Fallback preview toggle when EasyMDE's built-in toggle doesn't show the pane.
   * Uses EasyMDE's native .editor-preview element to preserve toolbar behavior.
   */
  togglePreviewFallback() {
    if (!this.editorContainer) return;
    const wrapper = this.editorContainer.querySelector(".EasyMDEContainer");
    if (!wrapper) return;

    // Prefer the native preview element so EasyMDE CSS/toolbar states remain correct
    let preview = wrapper.querySelector(".editor-preview");
    if (!preview) {
      preview = document.createElement("div");
      preview.className = "editor-preview";
      wrapper.appendChild(preview);
    }

    const cm = wrapper.querySelector(".CodeMirror");
    const isActive = preview.classList.contains("editor-preview-active");

    if (isActive) {
      // Turn off preview
      preview.classList.remove("editor-preview-active");
      preview.style.display = "none";
      preview.style.overflow = "";
      preview.style.maxHeight = "";
      // Show editor surface back
      if (cm) cm.style.display = "";
    } else {
      // Turn on preview and render content
      const val =
        this.easyMDE && typeof this.easyMDE.value === "function"
          ? this.easyMDE.value()
          : this.editorContainer?.querySelector("#easymde-editor")?.value || "";
      preview.innerHTML = this.markdownToHtml(val);
      preview.classList.add("editor-preview-active");
      preview.style.display = "block";
      // Ensure preview scrolls and does not cover the toolbar
      preview.style.overflowY = "auto";
      try {
        const scroller = this.easyMDE?.codemirror?.getScrollerElement?.();
        if (scroller) {
          preview.style.maxHeight = scroller.clientHeight + "px";
        }
      } catch (_) {}
      // Hide editor surface to avoid both showing at once
      if (cm) cm.style.display = "none";
    }
  }

  /**
   * Set up synchronized scrolling between editor and side-by-side preview
   */
  setupScrollSync() {
    if (!this.easyMDE || !this.editorContainer) return;

    // Clean up any previous listeners
    this.detachScrollSync();

    const cm = this.easyMDE.codemirror;
    const scroller = cm.getScrollerElement();
    const preview = this.editorContainer.querySelector(".editor-preview-side");

    if (!scroller || !preview) return;

    this._isSyncingScroll = false;

    this._onCodeScroll = () => {
      if (this._isSyncingScroll) return;
      if (!preview.classList.contains("editor-preview-active-side")) return;

      this._isSyncingScroll = true;
      const ratio =
        scroller.scrollTop /
        Math.max(1, scroller.scrollHeight - scroller.clientHeight);
      preview.scrollTop = ratio * (preview.scrollHeight - preview.clientHeight);
      this._isSyncingScroll = false;
    };

    this._onPreviewScroll = () => {
      if (this._isSyncingScroll) return;
      if (!preview.classList.contains("editor-preview-active-side")) return;

      this._isSyncingScroll = true;
      const ratio =
        preview.scrollTop /
        Math.max(1, preview.scrollHeight - preview.clientHeight);
      scroller.scrollTop =
        ratio * (scroller.scrollHeight - scroller.clientHeight);
      this._isSyncingScroll = false;
    };

    scroller.addEventListener("scroll", this._onCodeScroll);
    preview.addEventListener("scroll", this._onPreviewScroll);
  }

  /**
   * Remove scroll sync listeners if present
   */
  detachScrollSync() {
    try {
      if (this._onCodeScroll && this.easyMDE) {
        const scroller = this.easyMDE.codemirror.getScrollerElement();
        scroller && scroller.removeEventListener("scroll", this._onCodeScroll);
      }
      if (this._onPreviewScroll && this.editorContainer) {
        const preview = this.editorContainer.querySelector(
          ".editor-preview-side"
        );
        preview && preview.removeEventListener("scroll", this._onPreviewScroll);
      }
    } catch (_) {}
    this._onCodeScroll = null;
    this._onPreviewScroll = null;
    this._isSyncingScroll = false;
  }

  /**
   * Update word count display
   */
  updateWordCount() {
    if (!this.wordCountDisplay) return;

    // Markdown editor case
    if (this.easyMDE) {
      const content = this.easyMDE.value();
      const words = content.trim() ? content.trim().split(/\s+/).length : 0;
      const characters = content.length;
      const lines = content.split("\n").length;
      this.wordCountDisplay.textContent = `${words} words, ${characters} chars, ${lines} lines`;
      return;
    }

    // Block editor case (async retrieval)
    if (this.blockEditor) {
      try {
        this.blockEditor.getValue().then((jsonStr) => {
          let words = 0;
          let characters = 0;
          let lines = 0;
          try {
            const data = jsonStr ? JSON.parse(jsonStr) : null;
            const text = (data?.blocks || [])
              .map((b) => {
                if (b?.data?.text) return String(b.data.text);
                if (Array.isArray(b?.data?.items))
                  return b.data.items.join(" ");
                return "";
              })
              .join(" ");
            const normalized = (text || "")
              .replace(/<[^>]*>/g, " ")
              .replace(/\s+/g, " ")
              .trim();
            words = normalized ? normalized.split(/\s+/).length : 0;
            characters = normalized.length;
            lines = (normalized.match(/\n/g) || []).length + 1;
          } catch (_) {}
          this.wordCountDisplay.textContent = `${words} words, ${characters} chars, ${lines} lines`;
        });
      } catch (_) {
        this.wordCountDisplay.textContent = `0 words, 0 chars, 0 lines`;
      }
    }
  }

  /**
   * Set the display text for the custom editor type dropdown
   * @param {string} type - Editor type (markdown, block)
   */
  setEditorTypeDisplay(type) {
    if (this.editorTypeDisplay) {
      const displayText = type === "block" ? "Block" : "Markdown";
      // Update the text node (first child)
      this.editorTypeDisplay.firstChild.textContent = displayText;
      this.currentEditorType = type;
    }
  }

  /**
   * Toggle the visibility of the custom dropdown menu
   */
  toggleEditorTypeDropdown() {
    if (this.editorTypeMenu) {
      const isHidden = this.editorTypeMenu.classList.contains("hidden");
      if (isHidden) {
        this.editorTypeMenu.classList.remove("hidden");
      } else {
        this.editorTypeMenu.classList.add("hidden");
      }
    }
  }

  /**
   * Hide the custom dropdown menu
   */
  hideEditorTypeDropdown() {
    if (this.editorTypeMenu) {
      this.editorTypeMenu.classList.add("hidden");
    }
  }

  /**
   * Select an editor type from the custom dropdown
   * @param {string} type - Editor type (markdown, block)
   */
  async selectEditorType(type) {
    console.log("Selecting editor type:", type);

    // Update the display
    this.setEditorTypeDisplay(type);

    // Switch editors
    await this.switchEditor(type);

    // Mark as changed
    this.markAsChanged();
  }

  /**
   * Handle editor type change
   * @param {string} type - Editor type (markdown, block)
   */
  async handleEditorTypeChange(type) {
    // Switch editors on demand
    await this.switchEditor(type);
  }

  async switchEditor(type) {
    console.log("Switching editor to:", type);

    if (type === "block") {
      console.log("Switching to block editor...");
      // Destroy markdown editor if present
      try {
        if (this.easyMDE) {
          this.detachScrollSync();
          this.easyMDE.toTextArea();
          this.easyMDE = null;
        }
      } catch (_) {}
      await this.initializeBlockEditor();

      // Update custom dropdown to reflect the change
      this.setEditorTypeDisplay("block");
      console.log("Updated dropdown to show 'block'");

      console.log("Block editor initialized");
    } else {
      console.log("Switching to markdown editor...");
      // Capture current block editor content and convert to markdown
      let currentContent = "";
      try {
        if (this.blockEditor) {
          const blockContent = await this.blockEditor.getValue();
          currentContent = this.convertBlocksToMarkdown(blockContent);

          // Update note content with converted markdown
          if (this.note) {
            this.note.content = currentContent;
            this.note.editorType = "markdown";
            console.log(
              "Updated note content before switching to markdown editor"
            );
          }
        }
      } catch (error) {
        console.error("Error capturing block editor content:", error);
        currentContent = this.note?.content || "";
      }

      // Hide/destroy block editor and re-init markdown
      try {
        const holder = this.editorContainer.querySelector(
          "#block-editor-holder"
        );
        if (holder) holder.style.display = "none";
        if (this.blockEditor) {
          await this.blockEditor.destroy();
          this.blockEditor = null;
        }
      } catch (_) {}

      // Update note content before initializing markdown editor
      if (this.note && currentContent) {
        this.note.content = currentContent;
      }

      await this.initializeEasyMDE();

      // Update custom dropdown to reflect the change
      this.setEditorTypeDisplay("markdown");
      console.log("Updated dropdown to show 'markdown'");
    }

    // Update word count based on the active editor
    setTimeout(() => this.updateWordCount(), 0);
  }

  /**
   * Convert Editor.js blocks JSON to markdown
   * @param {string} blocksJson - JSON string from Editor.js
   * @returns {string} Markdown content
   */
  convertBlocksToMarkdown(blocksJson) {
    try {
      if (!blocksJson) return "";

      const data =
        typeof blocksJson === "string" ? JSON.parse(blocksJson) : blocksJson;
      if (!data || !Array.isArray(data.blocks)) return "";

      const markdownLines = [];

      data.blocks.forEach((block) => {
        if (!block || !block.type || !block.data) return;

        switch (block.type) {
          case "header":
            const level = block.data.level || 1;
            const headerPrefix = "#".repeat(Math.min(6, Math.max(1, level)));
            markdownLines.push(`${headerPrefix} ${block.data.text || ""}`);
            markdownLines.push(""); // Add blank line after header
            break;

          case "paragraph":
            markdownLines.push(block.data.text || "");
            markdownLines.push(""); // Add blank line after paragraph
            break;

          case "list":
            if (Array.isArray(block.data.items)) {
              const isOrdered = block.data.style === "ordered";
              block.data.items.forEach((item, index) => {
                const prefix = isOrdered ? `${index + 1}. ` : "- ";
                markdownLines.push(`${prefix}${item}`);
              });
              markdownLines.push(""); // Add blank line after list
            }
            break;

          case "checklist":
            if (Array.isArray(block.data.items)) {
              block.data.items.forEach((item) => {
                const checked = item.checked ? "x" : " ";
                markdownLines.push(`- [${checked}] ${item.text || ""}`);
              });
              markdownLines.push(""); // Add blank line after checklist
            }
            break;

          case "quote":
            const quoteText = block.data.text || "";
            const caption = block.data.caption || "";
            markdownLines.push(`> ${quoteText}`);
            if (caption) {
              markdownLines.push(`> — ${caption}`);
            }
            markdownLines.push(""); // Add blank line after quote
            break;

          case "code":
            markdownLines.push("```");
            markdownLines.push(block.data.code || "");
            markdownLines.push("```");
            markdownLines.push(""); // Add blank line after code block
            break;

          case "delimiter":
            markdownLines.push("---");
            markdownLines.push(""); // Add blank line after delimiter
            break;

          case "table":
            if (Array.isArray(block.data.content)) {
              block.data.content.forEach((row, rowIndex) => {
                if (Array.isArray(row)) {
                  const rowText = "| " + row.join(" | ") + " |";
                  markdownLines.push(rowText);

                  // Add header separator after first row
                  if (rowIndex === 0) {
                    const separator =
                      "| " + row.map(() => "---").join(" | ") + " |";
                    markdownLines.push(separator);
                  }
                }
              });
              markdownLines.push(""); // Add blank line after table
            }
            break;

          default:
            // For unknown block types, try to extract text content
            if (block.data.text) {
              markdownLines.push(block.data.text);
              markdownLines.push("");
            }
            break;
        }
      });

      // Remove trailing empty lines and join
      while (
        markdownLines.length > 0 &&
        markdownLines[markdownLines.length - 1] === ""
      ) {
        markdownLines.pop();
      }

      return markdownLines.join("\n");
    } catch (error) {
      console.error("Error converting blocks to markdown:", error);
      return "";
    }
  }

  /**
   * Convert markdown to HTML (enhanced implementation)
   * @param {string} markdown - Markdown text
   * @returns {string} HTML string
   */
  markdownToHtml(markdown) {
    if (!markdown)
      return '<p class="text-gray-500 italic">Nothing to preview yet...</p>';

    let html = markdown;

    // Code blocks (must be processed before inline code)
    html = html.replace(
      /```(\w+)?\n([\s\S]*?)```/gim,
      '<pre class="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg overflow-x-auto my-4"><code class="text-sm font-mono">$2</code></pre>'
    );

    // Headers (H1-H6)
    html = html.replace(
      /^###### (.*$)/gim,
      '<h6 class="text-sm font-semibold mt-3 mb-2 text-gray-700 dark:text-gray-300">$1</h6>'
    );
    html = html.replace(
      /^##### (.*$)/gim,
      '<h5 class="text-base font-semibold mt-3 mb-2 text-gray-800 dark:text-gray-200">$1</h5>'
    );
    html = html.replace(
      /^#### (.*$)/gim,
      '<h4 class="text-lg font-semibold mt-4 mb-2 text-gray-800 dark:text-gray-200">$1</h4>'
    );
    html = html.replace(
      /^### (.*$)/gim,
      '<h3 class="text-xl font-semibold mt-4 mb-3 text-gray-900 dark:text-gray-100">$1</h3>'
    );
    html = html.replace(
      /^## (.*$)/gim,
      '<h2 class="text-2xl font-semibold mt-6 mb-3 text-gray-900 dark:text-gray-100">$1</h2>'
    );
    html = html.replace(
      /^# (.*$)/gim,
      '<h1 class="text-3xl font-bold mt-8 mb-4 text-gray-900 dark:text-gray-100">$1</h1>'
    );

    // Strikethrough
    html = html.replace(
      /~~(.*?)~~/gim,
      '<del class="line-through text-gray-500">$1</del>'
    );

    // Bold
    html = html.replace(
      /\*\*(.*?)\*\*/gim,
      '<strong class="font-semibold">$1</strong>'
    );

    // Italic
    html = html.replace(/\*(.*?)\*/gim, '<em class="italic">$1</em>');

    // Inline code
    html = html.replace(
      /`(.*?)`/gim,
      '<code class="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-sm font-mono text-red-600 dark:text-red-400">$1</code>'
    );

    // Images
    html = html.replace(
      /!\[([^\]]*)\]\(([^)]+)\)/gim,
      '<img src="$2" alt="$1" class="max-w-full h-auto rounded-lg shadow-sm my-4" />'
    );

    // Links
    html = html.replace(
      /\[([^\]]+)\]\(([^)]+)\)/gim,
      '<a href="$2" class="text-blue-600 dark:text-blue-400 hover:underline font-medium" target="_blank" rel="noopener noreferrer">$1</a>'
    );

    // Tables
    html = html.replace(/^\|(.+)\|\s*$/gim, (match, content) => {
      const cells = content.split("|").map((cell) => cell.trim());
      const isHeader =
        html.indexOf(match) === html.indexOf(match) &&
        html
          .split("\n")
          [html.split("\n").indexOf(match.trim()) + 1]?.includes("---");

      if (isHeader) {
        return (
          '<tr class="border-b border-gray-200 dark:border-gray-700">' +
          cells
            .map(
              (cell) =>
                `<th class="px-4 py-2 text-left font-semibold">${cell}</th>`
            )
            .join("") +
          "</tr>"
        );
      } else {
        return (
          '<tr class="border-b border-gray-100 dark:border-gray-800">' +
          cells.map((cell) => `<td class="px-4 py-2">${cell}</td>`).join("") +
          "</tr>"
        );
      }
    });

    // Wrap table rows in table
    html = html.replace(
      /(<tr.*<\/tr>\s*)+/gims,
      '<table class="min-w-full border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden my-4">$&</table>'
    );

    // Ordered lists
    html = html.replace(/^\d+\. (.*$)/gim, '<li class="ml-4 mb-1">$1</li>');

    // Unordered lists
    html = html.replace(
      /^[\-\*\+] (.*$)/gim,
      '<li class="ml-4 mb-1">• $1</li>'
    );

    // Wrap lists
    html = html.replace(
      /(<li.*<\/li>\s*)+/gims,
      '<ul class="space-y-1 my-4 pl-4">$&</ul>'
    );

    // Blockquotes
    html = html.replace(
      /^> (.*$)/gim,
      '<blockquote class="border-l-4 border-blue-500 pl-4 italic text-gray-700 dark:text-gray-300 bg-blue-50 dark:bg-blue-900/20 py-2 my-4 rounded-r">$1</blockquote>'
    );

    // Horizontal rules
    html = html.replace(
      /^---$/gim,
      '<hr class="border-gray-300 dark:border-gray-600 my-6" />'
    );

    // Line breaks and paragraphs
    html = html.replace(/\n\n/gim, '</p><p class="mb-4">');
    html = html.replace(/\n/gim, "<br>");

    // Wrap in paragraphs if not already wrapped
    if (html && !html.startsWith("<")) {
      html = '<p class="mb-4 leading-relaxed">' + html + "</p>";
    }

    return html;
  }

  /**
   * Populate editor with note data
   */
  populateEditor() {
    if (!this.note) {
      console.log("No note data to populate");
      return;
    }

    console.log("Populating editor with note:", this.note.title);

    if (this.titleInput) {
      this.titleInput.value = this.note.title;
    }

    if (this.categorySelect) {
      this.categorySelect.value = this.note.category;
    }

    if (this.tagsInput) {
      this.tagsInput.value = this.note.tags.join(", ");
    }

    // EasyMDE content should already be set during initialization
    // Just ensure it's properly displayed and focused
    if (this.easyMDE) {
      try {
        // Refresh the editor display and make sure it's visible without user click
        this.ensureEditorVisible();

        // Focus the editor to make it ready for input
        setTimeout(() => {
          this.easyMDE.codemirror.focus();
          console.log("Editor focused and ready for input");
        }, 100);

        // Update word count
        this.updateWordCount();

        // Prepare scroll sync (no-op if not in split view)
        this.setupScrollSync();
      } catch (error) {
        console.error("Error refreshing EasyMDE:", error);
      }
    } else if (this.blockEditor) {
      // Focus the block editor and update metrics
      try {
        setTimeout(() => {
          this.blockEditor?.focus?.();
        }, 100);
      } catch (_) {}
      this.updateWordCount();
    } else {
      console.error("No editor initialized when trying to populate");
    }
  }

  /**
   * Bind event listeners
   */
  bindEvents() {
    // Title input
    if (this.titleInput) {
      this.titleInput.addEventListener("input", () => {
        this.markAsChanged();
      });
    }

    // Category select
    if (this.categorySelect) {
      this.categorySelect.addEventListener("change", () => {
        this.markAsChanged();
      });
    }

    // Tags input
    if (this.tagsInput) {
      this.tagsInput.addEventListener("input", () => {
        this.markAsChanged();
      });
    }

    // Custom editor type dropdown
    if (this.editorTypeDisplay && this.editorTypeMenu) {
      console.log("Binding event listeners to custom editor type dropdown");

      // Set initial editor type
      const initialType = this.note?.editorType || "markdown";
      this.setEditorTypeDisplay(initialType);

      // Toggle dropdown visibility
      this.editorTypeDisplay.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.toggleEditorTypeDropdown();
      });

      // Handle option selection
      Object.entries(this.editorTypeOptions).forEach(([value, option]) => {
        option.addEventListener("click", async (e) => {
          e.preventDefault();
          e.stopPropagation();
          console.log("CUSTOM DROPDOWN - Editor type selected:", value);

          try {
            await this.selectEditorType(value);
            this.hideEditorTypeDropdown();
          } catch (error) {
            console.error("Error changing editor type:", error);
          }
        });
      });

      // Close dropdown when clicking outside
      document.addEventListener("click", (e) => {
        if (
          !this.editorTypeDisplay.contains(e.target) &&
          !this.editorTypeMenu.contains(e.target)
        ) {
          this.hideEditorTypeDropdown();
        }
      });

      console.log("Custom dropdown event listeners bound successfully");

      // Add a temporary test function to window for manual testing
      window.testEditorSwitch = async (type) => {
        console.log("Manual test: switching to", type);
        await this.selectEditorType(type);
      };

      console.log("Added window.testEditorSwitch function for manual testing");
    } else {
      console.error("Custom editor type dropdown elements not found");
    }

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      this.handleKeyboardShortcuts(e);
    });

    // Prevent data loss on page unload
    window.addEventListener("beforeunload", (e) => {
      if (this.hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue =
          "You have unsaved changes. Are you sure you want to leave?";
        return e.returnValue;
      }
    });
  }

  /**
   * Handle keyboard shortcuts
   * @param {KeyboardEvent} event - Keyboard event
   */
  handleKeyboardShortcuts(event) {
    if (event.ctrlKey || event.metaKey) {
      switch (event.key) {
        case "s":
          event.preventDefault();
          this.saveNote();
          break;
      }
    }
  }

  /**
   * Mark note as changed
   */
  markAsChanged() {
    this.hasUnsavedChanges = true;
    const saveStatus = this.element.querySelector(".save-status");
    if (saveStatus) {
      saveStatus.textContent = "Unsaved changes";
      saveStatus.className =
        "save-status text-sm text-orange-500 dark:text-orange-400";
    }
  }

  /**
   * Mark note as saved
   */
  markAsSaved() {
    this.hasUnsavedChanges = false;
    const saveStatus = this.element.querySelector(".save-status");
    if (saveStatus) {
      saveStatus.textContent = "Saved";
      saveStatus.className =
        "save-status text-sm text-green-500 dark:text-green-400";
    }
  }

  /**
   * Start auto-save timer
   */
  startAutoSave() {
    this.autoSaveTimer = setInterval(() => {
      if (this.hasUnsavedChanges) {
        this.saveNote(true); // Silent save
      }
    }, this.autoSaveInterval);
  }

  /**
   * Stop auto-save timer
   */
  stopAutoSave() {
    if (this.autoSaveTimer) {
      clearInterval(this.autoSaveTimer);
      this.autoSaveTimer = null;
    }
  }

  /**
   * Save note to storage
   * @param {boolean} silent - Whether to show save feedback
   */
  async saveNote(silent = false) {
    try {
      // Update note with current values
      this.note.title = this.titleInput.value.trim() || "Untitled Note";

      // Decide active editor type by instance first, then UI/state fallback
      const activeType = this.blockEditor
        ? "block"
        : this.easyMDE
        ? "markdown"
        : this.currentEditorType || this.note.editorType || "markdown";

      // Capture content from the active editor
      let contentStr = "";
      if (activeType === "block" && this.blockEditor) {
        // For block editor, store the JSON content directly
        contentStr = await this.blockEditor.getValue();
      } else if (activeType === "markdown" && this.easyMDE) {
        // For markdown editor, store the markdown content
        contentStr = this.easyMDE.value();
      } else {
        // Fallback to existing note content
        contentStr = this.note?.content || "";
      }

      // Update note with current editor state
      this.note.editorType = activeType;
      this.note.content = contentStr;
      this.note.category = this.categorySelect.value;

      // Update the updatedAt timestamp
      this.note.updatedAt = new Date().toISOString();

      // Parse tags
      const tagsText = this.tagsInput.value.trim();
      this.note.tags = tagsText
        ? tagsText
            .split(",")
            .map((tag) => tag.trim())
            .filter((tag) => tag)
        : [];

      // Save to storage
      const success = storageManager.saveNote(this.note);

      if (success) {
        this.markAsSaved();
        this.lastSavedContent = JSON.stringify(this.note.toJSON());

        // Keep the custom dropdown in sync with the stored type
        this.setEditorTypeDisplay(this.note.editorType);

        if (!silent) {
          this.showSuccess("Note saved successfully");
        }

        // Update URL if this is a new note
        if (!this.noteId) {
          this.noteId = this.note.id;
          router.replace(`/editor/${this.note.id}`);
        }

        // Emit save event
        window.dispatchEvent(
          new CustomEvent("note:saved", {
            detail: { note: this.note },
          })
        );
      } else {
        throw new Error("Failed to save note");
      }
    } catch (error) {
      console.error("Save failed:", error);
      if (!silent) {
        this.showError("Failed to save note. Please try again.");
      }
    }
  }

  /**
   * Delete current note with confirmation
   */
  deleteNote() {
    if (!this.note || !this.noteId) return;

    const modal = Modal.confirm({
      title: "Delete Note",
      content: `Are you sure you want to delete "${this.note.title}"? This action cannot be undone.`,
      onConfirm: () => {
        if (storageManager.deleteNote(this.noteId)) {
          this.showSuccess("Note deleted successfully.");

          // Ensure proper cleanup before navigation
          modal.destroy();

          // Add a small delay to ensure modal cleanup is complete
          setTimeout(() => {
            // Force reset body overflow before navigation
            document.body.classList.remove("modal-open", "overflow-hidden");
            document.body.style.overflow = "";

            // Navigate back to dashboard
            router.navigate("/");
          }, 100);
        } else {
          this.showError("Failed to delete note. Please try again.");
          modal.destroy();
        }
      },
      onCancel: () => {
        modal.destroy();
      },
    });

    modal.show();
  }

  /**
   * Handle back navigation
   */
  async handleBack() {
    if (this.hasUnsavedChanges) {
      const modal = Modal.confirm({
        title: "Unsaved Changes",
        content:
          "You have unsaved changes. Do you want to save before leaving?",
        buttons: [
          {
            text: "Save & Leave",
            variant: "primary",
            onClick: async () => {
              await this.saveNote();
              modal.destroy();
              router.navigate("/");
            },
          },
          {
            text: "Leave Without Saving",
            variant: "secondary",
            onClick: () => {
              modal.destroy();
              router.navigate("/");
            },
          },
          {
            text: "Cancel",
            variant: "outline",
            onClick: () => {
              modal.destroy();
            },
          },
        ],
      });

      modal.show();
    } else {
      router.navigate("/");
    }
  }

  /**
   * Show success message
   * @param {string} message - Success message
   */
  showSuccess(message) {
    // Implementation for success toast/notification
    console.log("Success:", message);
  }

  /**
   * Show error message
   * @param {string} message - Error message
   */
  showError(message) {
    // Implementation for error toast/notification
    console.error("Error:", message);
  }

  /**
   * Get the DOM element
   * @returns {HTMLElement} Editor element
   */
  getElement() {
    return this.element;
  }

  /**
   * Destroy the editor
   */
  destroy() {
    this.stopAutoSave();

    // Clean up editor select polling interval
    if (this.editorSelectPollInterval) {
      clearInterval(this.editorSelectPollInterval);
      this.editorSelectPollInterval = null;
    }

    // Destroy EasyMDE instance
    if (this.easyMDE) {
      // Detach scroll sync before destroy
      this.detachScrollSync();
      this.easyMDE.toTextArea();
      this.easyMDE = null;
    }

    // Destroy Block Editor instance
    if (this.blockEditor) {
      try {
        this.blockEditor.destroy();
        this.blockEditor = null;
      } catch (_) {}
    }

    // Disconnect side-by-side observer if present
    if (this._sideObserver) {
      try {
        this._sideObserver.disconnect();
      } catch (_) {}
      this._sideObserver = null;
    }
    this._sideBySideActive = false;

    // Remove event listeners
    document.removeEventListener("keydown", this.handleKeyboardShortcuts);
    window.removeEventListener("beforeunload", this.handleBeforeUnload);

    // Remove from DOM
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }

    this.element = null;
    this.note = null;
  }
}

export default Editor;
