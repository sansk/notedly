/**
 * Block Editor wrapper using Editor.js
 * Provides a small abstraction so the rest of the app only deals with get/set/focus/destroy
 */
import EditorJS from "@editorjs/editorjs";
import Header from "@editorjs/header";
import List from "@editorjs/list";
import Quote from "@editorjs/quote";
import Checklist from "@editorjs/checklist";
import Table from "@editorjs/table";
import Delimiter from "@editorjs/delimiter";
import InlineCode from "@editorjs/inline-code";
import Marker from "@editorjs/marker";
import Underline from "@editorjs/underline";
import Code from "@editorjs/code";

export class BlockEditor {
  /**
   * @param {HTMLElement|string} holder - DOM element or element id for Editor.js
   * @param {Object} options - Optional configuration
   */
  constructor(holder, options = {}) {
    this.holder = holder;
    this.instance = null;
    this._onChange =
      typeof options.onChange === "function" ? options.onChange : null;
    this._initialData = options.initialData || null;
    this._readOnly = !!options.readOnly;
  }

  /**
   * Initialize Editor.js
   */
  async init() {
    if (this.instance) return this.instance;

    // Configure tools with inline tools available; no external tunes to avoid plugin errors
    const tools = {
      // Default paragraph tool (no class import needed)
      paragraph: {
        inlineToolbar: ["bold", "italic", "marker", "inlineCode", "underline"],
      },
      header: {
        class: Header,
        inlineToolbar: ["bold", "italic", "marker", "inlineCode", "underline"],
        config: {
          levels: [1, 2, 3, 4, 5, 6],
          defaultLevel: 2,
        },
      },
      list: {
        class: List,
        inlineToolbar: ["bold", "italic", "marker", "inlineCode", "underline"],
      },
      checklist: {
        class: Checklist,
        inlineToolbar: true,
      },
      quote: {
        class: Quote,
        inlineToolbar: ["bold", "italic", "marker"],
        config: {
          quotePlaceholder: "Enter a quote",
          captionPlaceholder: "— author",
        },
      },
      table: {
        class: Table,
        inlineToolbar: true,
        config: { rows: 2, cols: 3 },
      },
      delimiter: Delimiter,
      code: {
        class: Code,
      },

      // Inline tools (must be registered so they can be referenced in inlineToolbar arrays)
      inlineCode: { class: InlineCode },
      marker: { class: Marker },
      underline: { class: Underline },
    };

    const holderElement =
      typeof this.holder === "string"
        ? document.getElementById(this.holder)
        : this.holder;

    this.instance = new EditorJS({
      holder: holderElement,
      tools,
      placeholder: "Start writing…",
      readOnly: this._readOnly,
      autofocus: true,
      minHeight: 0,
      data: this._safeParse(this._initialData),
      onChange: async () => {
        if (this._onChange) {
          try {
            const data = await this.instance.save();
            this._onChange(data);
          } catch (_) {
            // ignore
          }
        }
      },
    });

    return this.instance;
  }

  /**
   * Render data into the editor
   * @param {string|Object|null} value - JSON string or object produced by editor.save()
   */
  async setValue(value) {
    if (!this.instance) await this.init();
    const data = this._safeParse(value);
    try {
      await this.instance.isReady;
      await this.instance.render(data);
    } catch (e) {
      // Log and ignore invalid/malformed data
      console.warn("Editor.js render skipped due to data error:", e);
    }
  }

  /**
   * Get current content as a JSON string
   * @returns {Promise<string>}
   */
  async getValue() {
    if (!this.instance) return "";
    try {
      const data = await this.instance.save();
      return JSON.stringify(data);
    } catch (_) {
      return "";
    }
  }

  /**
   * Focus the editor
   */
  async focus() {
    if (!this.instance) return;
    try {
      await this.instance.focus();
    } catch (_) {}
  }

  /**
   * Destroy the editor
   */
  async destroy() {
    if (!this.instance) return;
    try {
      await this.instance.isReady;
      await this.instance.destroy();
    } catch (_) {
      // ignore
    }
    this.instance = null;
  }

  _safeParse(value) {
    if (!value) {
      // default starting block
      return {
        time: Date.now(),
        blocks: [
          { type: "header", data: { text: "Start writing…", level: 2 } },
        ],
        version: "2.29.0",
      };
    }
    if (typeof value === "string") {
      try {
        const parsed = JSON.parse(value);
        if (parsed && Array.isArray(parsed.blocks)) {
          parsed.blocks = parsed.blocks.map((b) => {
            if (b && typeof b === "object") {
              const { tunes, ...rest } = b;
              return rest;
            }
            return b;
          });
        }
        return parsed;
      } catch (_) {
        return this._markdownToBlocks(value);
      }
    }
    if (typeof value === "object") {
      const obj = { ...value };
      if (Array.isArray(obj.blocks)) {
        obj.blocks = obj.blocks.map((b) => {
          if (b && typeof b === "object") {
            const { tunes, ...rest } = b;
            return rest;
          }
          return b;
        });
      }
      return obj;
    }
    return null;
  }

  /**
   * Convert simple Markdown text into Editor.js block data
   * Supports: headings (# .. ######), ordered/unordered lists, code fences, paragraphs, quotes (as paragraphs)
   */
  _markdownToBlocks(markdown) {
    const lines = String(markdown).replace(/\r\n/g, "\n").split("\n");
    const blocks = [];
    let i = 0;

    const pushParagraph = (text) => {
      const t = text.trim();
      if (!t) return;
      blocks.push({ type: "paragraph", data: { text: this._escape(t) } });
    };

    while (i < lines.length) {
      let line = lines[i];

      // code block ```...```
      if (/^```/.test(line)) {
        let codeLines = [];
        i++;
        while (i < lines.length && !/^```/.test(lines[i])) {
          codeLines.push(lines[i]);
          i++;
        }
        if (i < lines.length && /^```/.test(lines[i])) i++; // skip closing ```
        blocks.push({ type: "code", data: { code: codeLines.join("\n") } });
        continue;
      }

      // headers
      const h = line.match(/^(#{1,6})\s+(.*)$/);
      if (h) {
        const level = Math.min(6, h[1].length);
        const text = h[2].trim();
        blocks.push({
          type: "header",
          data: { text: this._escape(text), level },
        });
        i++;
        continue;
      }

      // ordered list
      if (/^\s*\d+\.\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*\d+\.\s+/, "").trim());
          i++;
        }
        blocks.push({ type: "list", data: { style: "ordered", items } });
        continue;
      }

      // unordered list
      if (/^\s*[-*+]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*[-*+]\s+/, "").trim());
          i++;
        }
        blocks.push({ type: "list", data: { style: "unordered", items } });
        continue;
      }

      // horizontal rule
      if (/^\s*---+\s*$/.test(line)) {
        i++;
        continue;
      }

      // blockquote -> flatten as paragraph
      if (/^\s*>\s+/.test(line)) {
        const parts = [];
        while (i < lines.length && /^\s*>\s+/.test(lines[i])) {
          parts.push(lines[i].replace(/^\s*>\s+/, ""));
          i++;
        }
        pushParagraph(parts.join(" "));
        continue;
      }

      // paragraph accumulation until blank line
      if (line.trim().length) {
        const parts = [];
        while (i < lines.length && lines[i].trim().length) {
          parts.push(lines[i]);
          i++;
        }
        pushParagraph(parts.join(" "));
        continue;
      }

      // blank line
      i++;
    }

    return {
      time: Date.now(),
      blocks,
      version: "2.29.0",
    };
  }

  _escape(text) {
    return String(text)
      .replace(/&/g, "&")
      .replace(/</g, "<")
      .replace(/>/g, ">");
  }
}

export default BlockEditor;
