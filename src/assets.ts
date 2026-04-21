/* Assets injected into Cursor's workbench.
 * Written as TypeScript constants (not separate .css/.js files) so that esbuild
 * bundles them into dist/extension.js and we don't need file-copy logic. */

export const BTN_ID = "my-rtl-toggle-btn";
export const BODY_CLASS = "my-rtl-active";

/* CSS: gated by body.my-rtl-active so the ⇄ button can toggle at runtime. */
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

/* ---------- RTL rules (only when body.${BODY_CLASS}) ---------- */

body.${BODY_CLASS} .composer-rendered-message .markdown-root,
body.${BODY_CLASS} .composer-human-message-container .composer-human-message,
body.${BODY_CLASS} .composer-human-message .aislash-editor-input-readonly {
    direction: rtl !important;
    unicode-bidi: plaintext !important;
}

body.${BODY_CLASS} .composer-rendered-message .markdown-root :is(p, ul, ol, li, h1, h2, h3, h4, h5, h6, blockquote),
body.${BODY_CLASS} .composer-human-message-container .aislash-editor-input-readonly {
    text-align: right !important;
    unicode-bidi: embed !important;
}

body.${BODY_CLASS} .composer-rendered-message .markdown-root a {
    unicode-bidi: plaintext !important;
}

/* Legacy chat */
body.${BODY_CLASS} .chat-markdown-part.rendered-markdown {
    direction: rtl !important;
    unicode-bidi: plaintext !important;
}

body.${BODY_CLASS} .chat-markdown-part.rendered-markdown :is(p, ul, ol, li, h1, h2, h3, h4, h5, h6, blockquote) {
    text-align: right !important;
    unicode-bidi: embed !important;
}

body.${BODY_CLASS} .chat-markdown-part.rendered-markdown a {
    unicode-bidi: plaintext !important;
}

body.${BODY_CLASS} .interactive-input-editor .view-lines {
    direction: rtl !important;
    text-align: right !important;
}

/* --- MUST STAY LTR even when RTL is on: code, terminals, tool output --- */
body.${BODY_CLASS} .composer-rendered-message pre,
body.${BODY_CLASS} .composer-rendered-message code,
body.${BODY_CLASS} .composer-rendered-message .monaco-editor,
body.${BODY_CLASS} .composer-code-block-container,
body.${BODY_CLASS} .composer-diff-block,
body.${BODY_CLASS} .composer-message-codeblock,
body.${BODY_CLASS} .composer-tool-former-message,
body.${BODY_CLASS} .composer-terminal-output,
body.${BODY_CLASS} .composer-tool-call-container,
body.${BODY_CLASS} .chat-markdown-part.rendered-markdown pre,
body.${BODY_CLASS} .chat-markdown-part.rendered-markdown code,
body.${BODY_CLASS} .interactive-result-code-block,
body.${BODY_CLASS} .interactive-result-editor {
    direction: ltr !important;
    unicode-bidi: isolate !important;
    text-align: left !important;
}

/* --- UI chrome stays LTR --- */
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
body.${BODY_CLASS} .ui-step-group-header {
    direction: ltr !important;
}

/* --- Tables: RTL layout, right-aligned cells --- */
body.${BODY_CLASS} .composer-rendered-message .markdown-root table,
body.${BODY_CLASS} .chat-markdown-part.rendered-markdown table {
    direction: rtl !important;
}

body.${BODY_CLASS} .composer-rendered-message .markdown-root table :is(th, td),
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
