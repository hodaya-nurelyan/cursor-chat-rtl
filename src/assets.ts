/* Assets injected into Cursor's workbench.
 * Written as TypeScript constants (not separate .css/.js files) so that esbuild
 * bundles them into dist/extension.js and we don't need file-copy logic. */

export const BTN_ID = "my-rtl-toggle-btn";
export const BODY_CLASS = "my-rtl-active";

/* CSS: gated by body.my-rtl-active so the ⇄ button can toggle at runtime.
 *
 * Cursor 2.x used `.composer-rendered-message .markdown-root`.
 * Cursor 3.x / newer Agent UI still has `.markdown-root`, but also renders AI
 * replies through streamdown / ui-markdown without relying on the old parent
 * chain. Target `.markdown-root` broadly and force descendants (Cursor's
 * stylex utilities otherwise win on `text-align` / `direction`). */
export const RTL_CSS = `
/* === MY-RTL === */

/* ---------- Toggle button in chat toolbar ---------- */
#${BTN_ID} {
    font-size: 14px !important;
    font-weight: bold !important;
    width: 28px;
    height: 28px;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    background: transparent;
    color: var(--vscode-foreground);
    opacity: 0.5;
    transition: opacity 0.2s, background 0.2s;
    flex-shrink: 0;
    display: flex !important;
    align-items: center;
    justify-content: center;
    text-decoration: none !important;
}
#${BTN_ID}:hover { opacity: 1; }
#${BTN_ID}.my-rtl-active {
    opacity: 1;
    background: var(--vscode-button-background, rgba(128, 128, 128, 0.3));
}

/* ---------- AI reply markdown (Cursor 3.x + legacy) ---------- */

body.${BODY_CLASS} .markdown-root,
body.${BODY_CLASS} .composer-message-markdown,
body.${BODY_CLASS} .ui-markdown,
body.${BODY_CLASS} .composer-rendered-message .markdown-root,
body.${BODY_CLASS} .chat-markdown-part.rendered-markdown {
    direction: rtl !important;
    unicode-bidi: plaintext !important;
    text-align: right !important;
}

/* Force children: Cursor stylex sets text-align/direction on div/span nodes
 * that are NOT classic markdown p/li, so tag-only selectors miss them. */
body.${BODY_CLASS} .markdown-root *:not(pre):not(code):not(.monaco-editor):not(.ui-code-block):not(.markdown-code-outer-container):not(.cursor-code-block-content):not([data-streamdown="code-block"]):not([data-streamdown="code-block-body"]):not([data-streamdown="code-block-header"]),
body.${BODY_CLASS} .composer-message-markdown *:not(pre):not(code):not(.monaco-editor):not(.ui-code-block):not(.markdown-code-outer-container):not([data-streamdown="code-block"]):not([data-streamdown="code-block-body"]),
body.${BODY_CLASS} .ui-markdown *:not(pre):not(code):not(.monaco-editor):not(.ui-code-block),
body.${BODY_CLASS} .chat-markdown-part.rendered-markdown *:not(pre):not(code) {
    direction: rtl !important;
    text-align: right !important;
    unicode-bidi: isolate !important;
}

body.${BODY_CLASS} .markdown-root :is(ul, ol),
body.${BODY_CLASS} .composer-message-markdown :is(ul, ol),
body.${BODY_CLASS} .ui-markdown :is(ul, ol),
body.${BODY_CLASS} .chat-markdown-part.rendered-markdown :is(ul, ol) {
    padding-right: 1.25em !important;
    padding-left: 0 !important;
}

body.${BODY_CLASS} .markdown-root a,
body.${BODY_CLASS} .composer-message-markdown a,
body.${BODY_CLASS} .ui-markdown a {
    unicode-bidi: plaintext !important;
}

/* ---------- User bubbles + input ---------- */

body.${BODY_CLASS} .composer-human-message-container .composer-human-message,
body.${BODY_CLASS} .composer-human-message .aislash-editor-input-readonly,
body.${BODY_CLASS} .aislash-editor-input,
body.${BODY_CLASS} .aislash-editor-input-readonly,
body.${BODY_CLASS} .ui-prompt-input,
body.${BODY_CLASS} .ui-prompt-input .ProseMirror,
body.${BODY_CLASS} .ui-prompt-input-tiptap-readonly,
body.${BODY_CLASS} .ui-prompt-input-tiptap-readonly__content,
body.${BODY_CLASS} .interactive-input-editor .view-lines {
    direction: rtl !important;
    text-align: right !important;
    unicode-bidi: plaintext !important;
}

/* --- MUST STAY LTR: code, terminals, tool output, streamdown blocks --- */
body.${BODY_CLASS} .markdown-root :is(pre, code),
body.${BODY_CLASS} .composer-message-markdown :is(pre, code),
body.${BODY_CLASS} .ui-markdown :is(pre, code),
body.${BODY_CLASS} .composer-rendered-message :is(pre, code, .monaco-editor),
body.${BODY_CLASS} .composer-code-block-container,
body.${BODY_CLASS} .composer-diff-block,
body.${BODY_CLASS} .composer-message-codeblock,
body.${BODY_CLASS} .composer-tool-former-message,
body.${BODY_CLASS} .composer-terminal-output,
body.${BODY_CLASS} .composer-tool-call-container,
body.${BODY_CLASS} .chat-markdown-part.rendered-markdown :is(pre, code),
body.${BODY_CLASS} .interactive-result-code-block,
body.${BODY_CLASS} .interactive-result-editor,
body.${BODY_CLASS} .ui-code-block,
body.${BODY_CLASS} .markdown-code-outer-container,
body.${BODY_CLASS} .cursor-code-block-content,
body.${BODY_CLASS} [data-streamdown="code-block"],
body.${BODY_CLASS} [data-streamdown="code-block-body"],
body.${BODY_CLASS} [data-streamdown="code-block-header"],
body.${BODY_CLASS} .monaco-editor {
    direction: ltr !important;
    unicode-bidi: isolate !important;
    text-align: left !important;
}

/* --- UI chrome / pickers stay LTR --- */
body.${BODY_CLASS} .chat-thinking-box,
body.${BODY_CLASS} .chat-used-context,
body.${BODY_CLASS} .chat-attached-context,
body.${BODY_CLASS} .chat-attached-context-attachment,
body.${BODY_CLASS} .chat-footer-toolbar,
body.${BODY_CLASS} .interactive-result-code-block-toolbar,
body.${BODY_CLASS} .interactive-input-and-execute-toolbar,
body.${BODY_CLASS} .interactive-input-and-side-toolbar,
body.${BODY_CLASS} .interactive-item-container .header,
body.${BODY_CLASS} .checkpoint-container,
body.${BODY_CLASS} .checkpoint-restore-container,
body.${BODY_CLASS} .request-hover,
body.${BODY_CLASS} .ui-step-group-header,
body.${BODY_CLASS} .ui-model-picker__trigger,
body.${BODY_CLASS} .ui-model-picker__trigger *,
body.${BODY_CLASS} .ui-model-picker__item-content,
body.${BODY_CLASS} .ui-model-picker__item-content *,
body.${BODY_CLASS} .ui-dropdown-menu,
body.${BODY_CLASS} .ui-dropdown-menu *,
body.${BODY_CLASS} .monaco-menu,
body.${BODY_CLASS} .monaco-menu *,
body.${BODY_CLASS} .ui-model-picker__trigger-text .markdown-root,
body.${BODY_CLASS} .ui-model-picker__trigger-text .markdown-root * {
    direction: ltr !important;
    text-align: left !important;
    unicode-bidi: normal !important;
}

/* --- Tables: RTL layout, right-aligned cells --- */
body.${BODY_CLASS} .markdown-root table,
body.${BODY_CLASS} .composer-message-markdown table,
body.${BODY_CLASS} .ui-markdown table,
body.${BODY_CLASS} .chat-markdown-part.rendered-markdown table {
    direction: rtl !important;
}

body.${BODY_CLASS} .markdown-root table :is(th, td),
body.${BODY_CLASS} .composer-message-markdown table :is(th, td),
body.${BODY_CLASS} .ui-markdown table :is(th, td),
body.${BODY_CLASS} .chat-markdown-part.rendered-markdown table :is(th, td) {
    text-align: right !important;
}
`;

/* JavaScript injected into workbench.html. Runs inside Cursor's renderer, so
 * it has direct DOM access. Uses a MutationObserver to keep the button alive
 * as the chat panel is created / destroyed by the user. */
export const RTL_JS = `/* === MY-RTL JS === */
(function () {
    "use strict";
    var BTN_ID = ${JSON.stringify(BTN_ID)};
    var BODY_CLASS = ${JSON.stringify(BODY_CLASS)};
    var STORAGE_KEY = "my-rtl-active";

    var CHAT_PANEL_SELECTOR = "#workbench\\\\.parts\\\\.auxiliarybar";
    var TOOLBAR_SELECTORS = [
        '.editor-actions .monaco-action-bar > ul.actions-container[aria-label="Editor actions"]',
        '.auxiliary-bar-title-hide-toolbar .monaco-action-bar > ul.actions-container[role="toolbar"]'
    ];
    var NEW_CHAT_COMMAND_IDS = [
        "composer.createNewComposerTab",
        "auxiliaryBar.newAgentMenu"
    ];

    function isActive() {
        var stored = localStorage.getItem(STORAGE_KEY);
        /* Default on: preserves prior UX for users upgrading from pre-toggle versions */
        return stored === null ? true : stored === "true";
    }

    function applyBodyClass() {
        if (!document.body) return;
        document.body.classList.toggle(BODY_CLASS, isActive());
    }

    function findChatPanel() {
        return document.querySelector(CHAT_PANEL_SELECTOR);
    }

    function findToolbar(panel) {
        for (var i = 0; i < TOOLBAR_SELECTORS.length; i++) {
            var el = panel.querySelector(TOOLBAR_SELECTORS[i]);
            if (el) return el;
        }
        return null;
    }

    function findAnchor(container) {
        for (var i = 0; i < NEW_CHAT_COMMAND_IDS.length; i++) {
            var li = container.querySelector('li.action-item[data-command-id="' + NEW_CHAT_COMMAND_IDS[i] + '"]');
            if (li) return li;
        }
        return null;
    }

    function createButton() {
        var li = document.createElement("li");
        li.className = "action-item";
        li.setAttribute("role", "presentation");

        var btn = document.createElement("a");
        btn.id = BTN_ID;
        btn.className = "action-label";
        btn.textContent = "\\u21C4";
        btn.title = "Toggle RTL for chat";
        btn.setAttribute("role", "button");
        btn.setAttribute("tabindex", "0");
        btn.classList.toggle(BODY_CLASS, isActive());

        btn.addEventListener("click", function (e) {
            e.preventDefault();
            e.stopPropagation();
            var active = !isActive();
            localStorage.setItem(STORAGE_KEY, active ? "true" : "false");
            document.body.classList.toggle(BODY_CLASS, active);
            btn.classList.toggle(BODY_CLASS, active);
        });

        li.appendChild(btn);
        return li;
    }

    function tryInsertButton() {
        if (document.getElementById(BTN_ID)) return;
        var panel = findChatPanel();
        if (!panel) return;
        var toolbar = findToolbar(panel);
        if (!toolbar) return;
        var anchor = findAnchor(toolbar);
        if (!anchor) return;
        anchor.insertAdjacentElement("afterend", createButton());
    }

    function start() {
        applyBodyClass();
        tryInsertButton();

        var observer = new MutationObserver(function () {
            tryInsertButton();
        });
        observer.observe(document.body, { childList: true, subtree: true });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start);
    } else {
        start();
    }
})();
`;
