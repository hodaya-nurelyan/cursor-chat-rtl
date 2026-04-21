import * as vscode from "vscode";
import * as path from "path";
import * as fs from "fs/promises";

import { RTL_CSS, RTL_JS } from "./assets";

const CSS_FILENAME = "my-rtl.css";
const JS_FILENAME = "my-rtl.js";
const BACKUP_SUFFIX = ".my-rtl.bak";

/* Region boundary comments that wrap our injected <link> + <script> tags in
 * workbench.html. Everything between MARKER_START and MARKER_END is fully
 * owned by this extension and gets replaced on every Activate. */
const MARKER_START = "<!-- MY-RTL-START -->";
const MARKER_END = "<!-- MY-RTL-END -->";
const INJECTION_REGION = /[\t ]*<!-- MY-RTL-START -->[\s\S]*?<!-- MY-RTL-END -->\r?\n?/;

/* Pre-v0.1.5 format used a single-line marker + link tag. We remove it on
 * upgrade so the new region can own the space cleanly. */
const LEGACY_MARKER = "<!-- MY-RTL-INJECTED -->";
const LEGACY_INJECTION = /[\t ]*<!-- MY-RTL-INJECTED -->[\s\S]*?<link rel="stylesheet"[^>]*my-rtl\.css[^>]*>\r?\n?/;

interface CursorPaths {
    readonly workbenchDir: string;
    readonly workbenchHtml: string;
    readonly cssFile: string;
    readonly jsFile: string;
}

function resolvePaths(): CursorPaths | null {
    const appRoot = vscode.env.appRoot;
    if (!appRoot) {
        return null;
    }
    const workbenchDir = path.join(appRoot, "out", "vs", "workbench");
    const workbenchHtml = path.join(
        appRoot,
        "out",
        "vs",
        "code",
        "electron-sandbox",
        "workbench",
        "workbench.html",
    );
    return {
        workbenchDir,
        workbenchHtml,
        cssFile: path.join(workbenchDir, CSS_FILENAME),
        jsFile: path.join(workbenchDir, JS_FILENAME),
    };
}

async function fileExists(filePath: string): Promise<boolean> {
    try {
        await fs.access(filePath);
        return true;
    } catch {
        return false;
    }
}

async function isActive(paths: CursorPaths): Promise<boolean> {
    if (!(await fileExists(paths.workbenchHtml))) {
        return false;
    }
    const html = await fs.readFile(paths.workbenchHtml, "utf-8");
    return html.includes(MARKER_START) || html.includes(LEGACY_MARKER);
}

async function backupOnce(original: string): Promise<void> {
    const backup = original + BACKUP_SUFFIX;
    if (!(await fileExists(backup))) {
        await fs.copyFile(original, backup);
    }
}

async function writeAssetFile(filePath: string, content: string): Promise<void> {
    await fs.writeFile(filePath, content, "utf-8");
    try {
        /* Clear the read-only bit that Windows adds for files inside
         * Program Files / AppData. Without this, the next non-admin
         * Activate would fail silently because fs.writeFile can't
         * overwrite a read-only file. */
        await fs.chmod(filePath, 0o666);
    } catch {
        /* chmod is best-effort; the main write already succeeded */
    }
}

async function writeAssets(paths: CursorPaths): Promise<void> {
    await writeAssetFile(paths.cssFile, RTL_CSS);
    await writeAssetFile(paths.jsFile, RTL_JS);
}

function buildInjection(version: string): string {
    /* ?v=<timestamp> busts Electron's resource cache so that refreshed assets
     * are re-fetched by the renderer on the next window load. */
    const cssTag = `<link rel="stylesheet" href="../../../workbench/${CSS_FILENAME}?v=${version}">`;
    const jsTag = `<script src="../../../workbench/${JS_FILENAME}?v=${version}"></script>`;
    return `\t${MARKER_START}\n\t${cssTag}\n\t${jsTag}\n\t${MARKER_END}\n\t`;
}

async function writeHtml(filePath: string, content: string): Promise<void> {
    await fs.writeFile(filePath, content, "utf-8");
    try {
        await fs.chmod(filePath, 0o666);
    } catch {
        /* best-effort: Windows sometimes sets files read-only after admin writes */
    }
}

async function upsertInjection(paths: CursorPaths, version: string): Promise<void> {
    let html = await fs.readFile(paths.workbenchHtml, "utf-8");
    html = html.replace(LEGACY_INJECTION, "");

    const injection = buildInjection(version);

    if (INJECTION_REGION.test(html)) {
        const refreshed = html.replace(INJECTION_REGION, injection);
        if (refreshed !== html) {
            await writeHtml(paths.workbenchHtml, refreshed);
        }
        return;
    }

    const patched = html.replace("</head>", `${injection}</head>`);
    if (patched === html) {
        throw new Error("Could not find </head> in workbench.html");
    }
    await writeHtml(paths.workbenchHtml, patched);
}

interface ActivateResult {
    readonly firstInstall: boolean;
}

async function activateRtl(paths: CursorPaths): Promise<ActivateResult> {
    const wasActive = await isActive(paths);
    await backupOnce(paths.workbenchHtml);
    await writeAssets(paths);
    await upsertInjection(paths, Date.now().toString());
    return { firstInstall: !wasActive };
}

async function deactivateRtl(paths: CursorPaths): Promise<void> {
    const backup = paths.workbenchHtml + BACKUP_SUFFIX;
    if (await fileExists(backup)) {
        await fs.copyFile(backup, paths.workbenchHtml);
        try {
            await fs.chmod(paths.workbenchHtml, 0o666);
        } catch {
            /* best-effort chmod */
        }
        await fs.unlink(backup);
    }
    for (const asset of [paths.cssFile, paths.jsFile]) {
        if (await fileExists(asset)) {
            await fs.unlink(asset);
        }
    }
}

async function promptRestart(): Promise<void> {
    const choice = await vscode.window.showInformationMessage(
        "My RTL: restart Cursor to apply changes.",
        "Quit Now",
        "Later",
    );
    if (choice === "Quit Now") {
        await vscode.commands.executeCommand("workbench.action.quit");
    }
}

async function promptReload(message: string): Promise<void> {
    const choice = await vscode.window.showInformationMessage(
        message,
        "Reload Window",
        "Later",
    );
    if (choice === "Reload Window") {
        await vscode.commands.executeCommand("workbench.action.reloadWindow");
    }
}

function handleError(action: string, err: unknown): void {
    const e = err as NodeJS.ErrnoException;
    if (e.code === "EACCES" || e.code === "EPERM") {
        vscode.window.showErrorMessage(
            `My RTL ${action} failed: permission denied. ` +
                `Try running Cursor as Administrator / with sudo, then retry.`,
        );
        return;
    }
    vscode.window.showErrorMessage(`My RTL ${action} failed: ${e.message ?? String(err)}`);
}

async function ensureLocalUi(paths: CursorPaths): Promise<boolean> {
    if (await fileExists(paths.workbenchHtml)) {
        return true;
    }
    const isRemote = Boolean(vscode.env.remoteName);
    const hint = isRemote
        ? `The extension is running in a remote host (${vscode.env.remoteName}) where the UI is not rendered. ` +
          `Install the extension on your LOCAL Cursor (Windows/macOS), not inside the remote.`
        : `workbench.html was not found at the expected path.`;
    vscode.window.showErrorMessage(
        `My RTL: Cursor workbench not found. ${hint} Looked for: ${paths.workbenchHtml}`,
    );
    return false;
}

async function runActivate(paths: CursorPaths): Promise<void> {
    try {
        if (!(await ensureLocalUi(paths))) {
            return;
        }
        const result = await activateRtl(paths);
        if (result.firstInstall) {
            await promptRestart();
            return;
        }
        await promptReload(
            "My RTL: assets refreshed. Reload the window to apply. " +
                "Other Cursor windows need to be reloaded individually too.",
        );
    } catch (err) {
        handleError("activate", err);
    }
}

async function runDeactivate(paths: CursorPaths): Promise<void> {
    try {
        if (!(await ensureLocalUi(paths))) {
            return;
        }
        if (!(await isActive(paths))) {
            vscode.window.showInformationMessage("My RTL is already inactive.");
            return;
        }
        await deactivateRtl(paths);
        await promptRestart();
    } catch (err) {
        handleError("deactivate", err);
    }
}

async function runStatus(paths: CursorPaths): Promise<void> {
    try {
        const active = await isActive(paths);
        vscode.window.showInformationMessage(
            active ? "My RTL is ACTIVE" : "My RTL is INACTIVE",
        );
    } catch (err) {
        handleError("status", err);
    }
}

async function runToggle(paths: CursorPaths): Promise<void> {
    const active = await isActive(paths).catch(() => false);
    await (active ? runDeactivate(paths) : runActivate(paths));
}

async function runDiagnose(
    paths: CursorPaths,
    extensionVersion: string,
): Promise<void> {
    const channel = vscode.window.createOutputChannel("My RTL");
    channel.clear();
    channel.appendLine(`My RTL diagnose — v${extensionVersion}`);
    channel.appendLine(`appName: ${vscode.env.appName}`);
    channel.appendLine(`remoteName: ${vscode.env.remoteName ?? "(local)"}`);
    channel.appendLine(`appRoot: ${vscode.env.appRoot}`);
    channel.appendLine(``);

    channel.appendLine(`workbench.html: ${paths.workbenchHtml}`);
    const htmlExists = await fileExists(paths.workbenchHtml);
    channel.appendLine(`  exists: ${htmlExists}`);
    if (htmlExists) {
        const html = await fs.readFile(paths.workbenchHtml, "utf-8");
        channel.appendLine(`  has new marker (${MARKER_START}): ${html.includes(MARKER_START)}`);
        channel.appendLine(`  has legacy marker (${LEGACY_MARKER}): ${html.includes(LEGACY_MARKER)}`);
        const region = html.match(INJECTION_REGION);
        channel.appendLine(`  injected region:\n${region?.[0]?.trimEnd() ?? "(not found)"}`);
    }
    channel.appendLine(`  backup exists: ${await fileExists(paths.workbenchHtml + BACKUP_SUFFIX)}`);

    channel.appendLine(``);
    await logAsset(channel, "CSS", paths.cssFile);
    await logAsset(channel, "JS", paths.jsFile);

    channel.show(true);
}

async function logAsset(
    channel: vscode.OutputChannel,
    label: string,
    filePath: string,
): Promise<void> {
    channel.appendLine(`${label} file: ${filePath}`);
    const exists = await fileExists(filePath);
    channel.appendLine(`  exists: ${exists}`);
    if (!exists) {
        return;
    }
    const stat = await fs.stat(filePath);
    const content = await fs.readFile(filePath, "utf-8");
    channel.appendLine(`  size: ${stat.size} bytes, mode: ${(stat.mode & 0o777).toString(8)}`);
    channel.appendLine(`  first 80 chars: ${content.slice(0, 80).replace(/\n/g, "\\n")}`);
}

export function activate(context: vscode.ExtensionContext): void {
    const paths = resolvePaths();
    if (!paths) {
        vscode.window.showWarningMessage("My RTL: could not resolve Cursor app root.");
        return;
    }

    const version = context.extension.packageJSON.version ?? "unknown";

    context.subscriptions.push(
        vscode.commands.registerCommand("my-rtl.activate", () => runActivate(paths)),
        vscode.commands.registerCommand("my-rtl.deactivate", () => runDeactivate(paths)),
        vscode.commands.registerCommand("my-rtl.status", () => runStatus(paths)),
        vscode.commands.registerCommand("my-rtl.toggle", () => runToggle(paths)),
        vscode.commands.registerCommand("my-rtl.diagnose", () => runDiagnose(paths, version)),
    );
}

export function deactivate(): void {
    /* nothing to clean up — disk state is managed via explicit commands */
}
