import * as monaco from 'monaco-editor/esm/vs/editor/editor.api';
import 'monaco-editor/esm/vs/basic-languages/lua/lua.contribution';
import 'monaco-editor/esm/vs/basic-languages/xml/xml.contribution';
import 'monaco-editor/esm/vs/editor/contrib/suggest/browser/suggestController';
import 'monaco-editor/esm/vs/editor/contrib/hover/browser/hoverContribution';
import 'monaco-editor/esm/vs/editor/contrib/parameterHints/browser/parameterHints';
import 'monaco-editor/esm/vs/editor/contrib/find/browser/findController';
import 'monaco-editor/esm/vs/editor/contrib/folding/browser/folding';
import 'monaco-editor/esm/vs/editor/contrib/bracketMatching/browser/bracketMatching';
import 'monaco-editor/esm/vs/editor/contrib/comment/browser/comment';
import 'monaco-editor/esm/vs/editor/contrib/multicursor/browser/multicursor';
import 'monaco-editor/esm/vs/editor/contrib/wordHighlighter/browser/wordHighlighter';
import 'monaco-editor/esm/vs/editor/contrib/contextmenu/browser/contextmenu';
import 'monaco-editor/esm/vs/editor/contrib/clipboard/browser/clipboard';
import 'monaco-editor/esm/vs/editor/contrib/gotoError/browser/gotoError';
import 'monaco-editor/esm/vs/editor/contrib/linesOperations/browser/linesOperations';
import 'monaco-editor/esm/vs/editor/contrib/snippet/browser/snippetController2';
import 'monaco-editor/esm/vs/editor/contrib/indentation/browser/indentation';
import 'monaco-editor/esm/vs/editor/contrib/wordOperations/browser/wordOperations';
import 'monaco-editor/esm/vs/editor/standalone/browser/quickAccess/standaloneGotoLineQuickAccess';
import 'monaco-editor/esm/vs/editor/standalone/browser/quickAccess/standaloneCommandsQuickAccess';
import luaparse from 'luaparse';
import { describe, signature } from './apidocs.js';

self.MonacoEnvironment = { getWorkerUrl: () => './editor.worker.js' };

monaco.languages.register({ id: 'toc', extensions: ['.toc'] });
monaco.languages.setMonarchTokensProvider('toc', {
  tokenizer: { root: [[/^##\s*[\w-]+(?=:)/, 'keyword'], [/^#.*$/, 'comment'], [/:.*$/, 'string'], [/^[^#].*$/, 'type.identifier']] }
});

monaco.editor.defineTheme('wowdev', {
  base: 'vs-dark', inherit: true,
  rules: [{ token: 'keyword', foreground: 'C586C0' }, { token: 'type.identifier', foreground: '4EC9B0' }],
  colors: { 'editor.background': '#1e1e1e' }
});
monaco.editor.defineTheme('wowlight', { base: 'vs', inherit: true, rules: [], colors: {} });
monaco.editor.defineTheme('wowwow', {
  base: 'vs-dark', inherit: true,
  rules: [{ token: 'keyword', foreground: 'FFD100' }, { token: 'string', foreground: '9CD67A' }, { token: 'comment', foreground: '8A7A5A' }, { token: 'type.identifier', foreground: '6FC3FF' }],
  colors: { 'editor.background': '#120d08', 'editor.lineHighlightBackground': '#2a1e10', 'editorLineNumber.foreground': '#6b4f1d', 'editorLineNumber.activeForeground': '#ffd100', 'editor.selectionBackground': '#5a3d12', 'editorGutter.background': '#120d08' }
});

const TOC_TAGS = ['Interface', 'Title', 'Notes', 'Author', 'Version', 'Dependencies', 'RequiredDeps', 'OptionalDeps', 'LoadOnDemand', 'LoadWith', 'LoadManagers', 'SavedVariables', 'SavedVariablesPerCharacter', 'DefaultState', 'IconTexture', 'IconAtlas', 'AddonCompartmentFunc', 'AddonCompartmentFuncOnEnter', 'AddonCompartmentFuncOnLeave', 'Category', 'Group', 'X-Website', 'X-License', 'AllowLoadGameType', 'OnlyBetaAndPTR'];
const SCRIPTS = ['OnLoad', 'OnShow', 'OnHide', 'OnEvent', 'OnUpdate', 'OnClick', 'PreClick', 'PostClick', 'OnDoubleClick', 'OnEnter', 'OnLeave', 'OnMouseDown', 'OnMouseUp', 'OnMouseWheel', 'OnDragStart', 'OnDragStop', 'OnReceiveDrag', 'OnSizeChanged', 'OnValueChanged', 'OnMinMaxChanged', 'OnTextChanged', 'OnEnterPressed', 'OnEscapePressed', 'OnTabPressed', 'OnEditFocusGained', 'OnEditFocusLost', 'OnChar', 'OnKeyDown', 'OnKeyUp', 'OnAttributeChanged', 'OnVerticalScroll', 'OnHorizontalScroll', 'OnScrollRangeChanged', 'OnTooltipSetDefaultAnchor', 'OnHyperlinkClick', 'OnHyperlinkEnter', 'OnHyperlinkLeave', 'OnCooldownDone'];
const ELEMENTS = {
  Ui: ['Script', 'Include', 'Frame', 'Button', 'CheckButton', 'EditBox', 'Slider', 'StatusBar', 'ScrollFrame', 'Cooldown', 'GameTooltip', 'MessageFrame', 'ScrollingMessageFrame', 'SimpleHTML', 'ModelScene', 'PlayerModel', 'DropdownButton', 'EventFrame', 'Texture', 'FontString', 'Font', 'FontFamily'],
  frame: ['Size', 'Anchors', 'Layers', 'Frames', 'Scripts', 'KeyValues', 'HitRectInsets', 'Attributes', 'ResizeBounds', 'Animations'],
  Layers: ['Layer'], Layer: ['Texture', 'FontString', 'MaskTexture', 'Line'],
  Frames: ['Frame', 'Button', 'CheckButton', 'EditBox', 'Slider', 'StatusBar', 'ScrollFrame', 'Cooldown', 'GameTooltip', 'MessageFrame', 'ScrollingMessageFrame', 'SimpleHTML', 'ModelScene', 'PlayerModel', 'DropdownButton', 'EventFrame'],
  Anchors: ['Anchor'], Anchor: ['Offset'], Offset: ['AbsDimension'], Size: ['AbsDimension'],
  Texture: ['Size', 'Anchors', 'TexCoords', 'Color', 'Gradient', 'Animations', 'KeyValues'],
  FontString: ['Size', 'Anchors', 'Color', 'Shadow', 'FontHeight', 'KeyValues'],
  Button: ['NormalTexture', 'PushedTexture', 'DisabledTexture', 'HighlightTexture', 'ButtonText', 'NormalFont', 'HighlightFont', 'DisabledFont', 'PushedTextOffset'],
  CheckButton: ['CheckedTexture', 'DisabledCheckedTexture'], Slider: ['ThumbTexture'], StatusBar: ['BarTexture', 'BarColor'], ScrollFrame: ['ScrollChild'],
  Scripts: SCRIPTS, KeyValues: ['KeyValue']
};
const ATTRS = {
  frame: ['name', 'parentKey', 'parentArray', 'inherits', 'mixin', 'secureMixin', 'virtual', 'parent', 'hidden', 'toplevel', 'movable', 'resizable', 'enableMouse', 'enableKeyboard', 'clampedToScreen', 'frameStrata', 'frameLevel', 'alpha', 'scale', 'setAllPoints', 'clipChildren', 'flattenRenderLayers', 'id', 'registerForDrag', 'text', 'intrinsic'],
  Texture: ['name', 'parentKey', 'parentArray', 'inherits', 'mixin', 'file', 'atlas', 'useAtlasSize', 'hidden', 'alpha', 'alphaMode', 'setAllPoints', 'horizTile', 'vertTile', 'desaturated', 'snapToPixelGrid', 'texelSnappingBias', 'textureSubLevel', 'virtual'],
  FontString: ['name', 'parentKey', 'parentArray', 'inherits', 'mixin', 'text', 'font', 'justifyH', 'justifyV', 'maxLines', 'wordwrap', 'nonspacewrap', 'hidden', 'alpha', 'setAllPoints', 'outline', 'virtual'],
  Anchor: ['point', 'relativeTo', 'relativeKey', 'relativePoint', 'x', 'y'],
  Layer: ['level', 'textureSubLevel'], Size: ['x', 'y'], AbsDimension: ['x', 'y'], Color: ['r', 'g', 'b', 'a', 'color'],
  TexCoords: ['left', 'right', 'top', 'bottom'], KeyValue: ['key', 'value', 'type'], script: ['function', 'method', 'inherit', 'intrinsicOrder'],
  Font: ['name', 'font', 'height', 'outline', 'monochrome', 'justifyH', 'justifyV', 'inherits', 'virtual'], Include: ['file'], Script: ['file']
};
const ENUMS = {
  point: ['TOPLEFT', 'TOP', 'TOPRIGHT', 'LEFT', 'CENTER', 'RIGHT', 'BOTTOMLEFT', 'BOTTOM', 'BOTTOMRIGHT'],
  frameStrata: ['BACKGROUND', 'LOW', 'MEDIUM', 'HIGH', 'DIALOG', 'FULLSCREEN', 'FULLSCREEN_DIALOG', 'TOOLTIP'],
  level: ['BACKGROUND', 'BORDER', 'ARTWORK', 'OVERLAY', 'HIGHLIGHT'],
  alphaMode: ['DISABLE', 'BLEND', 'ALPHAKEY', 'ADD', 'MOD'],
  justifyH: ['LEFT', 'CENTER', 'RIGHT'], justifyV: ['TOP', 'MIDDLE', 'BOTTOM'], outline: ['NONE', 'NORMAL', 'THICK'],
  bool: ['true', 'false'], inherit: ['prepend', 'append', 'none']
};
ENUMS.relativePoint = ENUMS.point;
const BOOLS = new Set(['hidden', 'toplevel', 'movable', 'resizable', 'enableMouse', 'enableKeyboard', 'clampedToScreen', 'setAllPoints', 'clipChildren', 'virtual', 'useAtlasSize', 'horizTile', 'vertTile', 'desaturated', 'wordwrap', 'nonspacewrap', 'monochrome', 'intrinsic', 'flattenRenderLayers']);
const FRAME_TAGS = new Set(ELEMENTS.Frames);

export const ctx = { api: null, data: null, onApi: null, luaCheck: text => { try { luaparse.parse(text, { luaVersion: '5.1', comments: false, encodingMode: 'none' }); return null; } catch (e) { return { line: e.line || 1, message: e.message.replace(/^\[\d+:\d+\]\s*/, '') }; } } };

function apiIndex() {
  const a = ctx.api;
  if (!a) return null;
  if (a._idx) return a._idx;
  const globals = [], methods = new Map();
  for (const f of Object.values(a.functions)) if (!f.ns) globals.push(f);
  for (const list of Object.values(a.widgets)) for (const f of list) if (!methods.has(f.name)) methods.set(f.name, f);
  a._idx = { globals, methods };
  return a._idx;
}

const kindFn = monaco.languages.CompletionItemKind.Function;

monaco.languages.registerCompletionItemProvider('lua', {
  triggerCharacters: ['.', ':', '"', "'"],
  provideCompletionItems(model, pos) {
    const a = ctx.api; const idx = apiIndex();
    if (!a) return { suggestions: [] };
    const line = model.getLineContent(pos.lineNumber).slice(0, pos.column - 1);
    const word = model.getWordUntilPosition(pos);
    const range = new monaco.Range(pos.lineNumber, word.startColumn, pos.lineNumber, word.endColumn);
    let m;
    if ((m = /(RegisterEvent|UnregisterEvent|RegisterUnitEvent|IsEventRegistered|EventRegistry:RegisterFrameEventAndCallback)\s*\(\s*["']\w*$/.exec(line)) || /event\s*==\s*["']\w*$/.test(line)) {
      return { suggestions: Object.values(a.events).map(e => ({ label: e.name, kind: monaco.languages.CompletionItemKind.Event, insertText: e.name, range, detail: e.payload.map(p => p.name).join(', '), documentation: { value: e.doc || (e.system + ' event') } })) };
    }
    if ((m = /\b(Enum\.(\w+))\.\w*$/.exec(line)) && a.enums[m[2]]) {
      return { suggestions: a.enums[m[2]].map(x => ({ label: x.name, kind: monaco.languages.CompletionItemKind.EnumMember, insertText: x.name, range, detail: String(x.value) })) };
    }
    if (/\bEnum\.\w*$/.test(line)) return { suggestions: Object.keys(a.enums).map(n => ({ label: n, kind: monaco.languages.CompletionItemKind.Enum, insertText: n, range })) };
    if ((m = /\b(C_\w+)\.\w*$/.exec(line)) && a.namespaces[m[1]]) {
      return { suggestions: a.namespaces[m[1]].map(n => { const f = a.functions[m[1] + '.' + n]; return { label: n, kind: kindFn, insertText: n, range, detail: signature(f), documentation: { value: describe(f) } }; }) };
    }
    if (/[\w\])]:\w*$/.test(line)) {
      return { suggestions: Array.from(idx.methods.values()).map(f => ({ label: f.name, kind: monaco.languages.CompletionItemKind.Method, insertText: f.name, range, detail: f.widget, documentation: { value: describe(f) } })) };
    }
    if (/\.\w*$/.test(line)) return { suggestions: [] };
    const sug = [];
    for (const n of Object.keys(a.namespaces)) sug.push({ label: n, kind: monaco.languages.CompletionItemKind.Module, insertText: n, range });
    for (const f of idx.globals) sug.push({ label: f.name, kind: kindFn, insertText: f.name, range, detail: signature(f), documentation: { value: describe(f) } });
    for (const k of ['CreateFrame', 'hooksecurefunc', 'Mixin', 'CreateFromMixins', 'SlashCmdList', 'C_Timer', 'UIParent', 'GameTooltip', 'DEFAULT_CHAT_FRAME', 'print', 'Enum'])
      if (!sug.some(s => s.label === k)) sug.push({ label: k, kind: monaco.languages.CompletionItemKind.Variable, insertText: k, range });
    sug.push({ label: 'eventframe', kind: monaco.languages.CompletionItemKind.Snippet, range, insertTextRules: 4, documentation: 'Frame that listens for events', insertText: 'local f = CreateFrame("Frame")\nf:RegisterEvent("${1:PLAYER_LOGIN}")\nf:SetScript("OnEvent", function(self, event, ...)\n\t$0\nend)' });
    sug.push({ label: 'slash', kind: monaco.languages.CompletionItemKind.Snippet, range, insertTextRules: 4, documentation: 'Slash command', insertText: 'SLASH_${1:MYADDON}1 = "/${2:myaddon}"\nSlashCmdList["${1:MYADDON}"] = function(msg)\n\t$0\nend' });
    return { suggestions: sug };
  }
});

function lookup(name, isMethod) {
  const a = ctx.api; if (!a) return null;
  if (isMethod) return apiIndex().methods.get(name) || null;
  return a.functions[name] || null;
}

monaco.languages.registerHoverProvider('lua', {
  provideHover(model, pos) {
    const a = ctx.api; if (!a) return null;
    const line = model.getLineContent(pos.lineNumber);
    const re = /(?:(C_\w+|Enum)\.)?(\w+)/g;
    let m;
    while ((m = re.exec(line))) {
      const s = m.index + 1, e = s + m[0].length;
      if (pos.column < s || pos.column > e) continue;
      const before = line.slice(0, m.index);
      let f = m[1] && m[1] !== 'Enum' ? lookup(m[1] + '.' + m[2]) : null;
      if (!f && /:$/.test(before)) f = lookup(m[2], true);
      if (!f && !m[1]) f = lookup(m[2]);
      if (f) return { range: new monaco.Range(pos.lineNumber, s, pos.lineNumber, e), contents: [{ value: describe(f) }] };
      const ev = a.events[m[2]];
      if (ev) return { contents: [{ value: '**' + ev.name + '** (event)\n\n' + (ev.doc || '') + (ev.payload.length ? '\n\nPayload: ' + ev.payload.map(p => '`' + p.name + '` ' + p.type).join(', ') : '') }] };
    }
    return null;
  }
});

monaco.languages.registerSignatureHelpProvider('lua', {
  signatureHelpTriggerCharacters: ['(', ','],
  provideSignatureHelp(model, pos) {
    const text = model.getValueInRange(new monaco.Range(Math.max(1, pos.lineNumber - 5), 1, pos.lineNumber, pos.column));
    let depth = 0, commas = 0, i = text.length - 1;
    for (; i >= 0; i--) {
      const c = text[i];
      if (c === ')') depth++;
      else if (c === '(') { if (depth === 0) break; depth--; }
      else if (c === ',' && depth === 0) commas++;
    }
    if (i < 0) return null;
    const m = /((?:C_\w+\.)?\w+)\s*$/.exec(text.slice(0, i));
    if (!m) return null;
    const isMethod = text[i - m[0].length - 1] === ':';
    const f = lookup(m[1], isMethod) || (!isMethod ? null : null);
    if (!f) return null;
    return {
      value: { activeSignature: 0, activeParameter: commas, signatures: [{ label: signature(f), documentation: { value: f.doc || '' }, parameters: f.args.map(a2 => ({ label: a2.nilable || a2.def != null ? '[' + a2.name + ']' : a2.name, documentation: a2.type + (a2.doc ? ' — ' + a2.doc : '') })) }] },
      dispose() {}
    };
  }
});

function xmlContext(model, pos) {
  const text = model.getValueInRange(new monaco.Range(1, 1, pos.lineNumber, pos.column));
  const stack = [];
  const re = /<(\/?)([\w:]+)([^<>]*?)(\/?)>/g;
  let m;
  while ((m = re.exec(text))) {
    if (m[1]) stack.pop(); else if (!m[4] && !m[2].startsWith('?')) stack.push(m[2]);
  }
  const lastOpen = text.lastIndexOf('<'), lastClose = text.lastIndexOf('>');
  let inTag = null;
  if (lastOpen > lastClose) {
    const frag = text.slice(lastOpen + 1);
    const tm = /^([\w:]+)/.exec(frag);
    inTag = { tag: tm ? tm[1] : null, frag, nameOnly: /^[\w:]*$/.test(frag) };
    const am = /([\w:]+)\s*=\s*"([^"]*)$/.exec(frag);
    if (am) inTag.attr = am[1];
  }
  return { parent: stack[stack.length - 1] || null, inTag };
}

monaco.languages.registerCompletionItemProvider('xml', {
  triggerCharacters: ['<', ' ', '"', ','],
  provideCompletionItems(model, pos) {
    const { parent, inTag } = xmlContext(model, pos);
    const word = model.getWordUntilPosition(pos);
    const range = new monaco.Range(pos.lineNumber, word.startColumn, pos.lineNumber, word.endColumn);
    const d = ctx.data;
    const vals = list => ({ suggestions: list.map(v => ({ label: v, kind: monaco.languages.CompletionItemKind.Value, insertText: v, range })) });
    if (inTag && inTag.attr) {
      const at = inTag.attr;
      if (at === 'inherits' && d) {
        const isText = inTag.tag === 'FontString';
        return vals(isText ? Array.from(d.fonts.keys()).map(k => d.fonts.get(k).el.getAttribute('name')) : Array.from(d.templates.values()).filter(t => !t.intrinsic).map(t => t.el.getAttribute('name')));
      }
      if ((at === 'style' || at === 'font') && d) return vals(Array.from(d.fonts.values()).map(t => t.el.getAttribute('name')));
      if (at === 'atlas' && d) return vals(Object.values(d.atlas).map(a2 => a2.name).filter(Boolean));
      if (BOOLS.has(at)) return vals(ENUMS.bool);
      if (ENUMS[at]) return vals(ENUMS[at]);
      return { suggestions: [] };
    }
    if (inTag && !inTag.nameOnly && inTag.tag) {
      const t = inTag.tag;
      const list = ATTRS[t] || (FRAME_TAGS.has(t) || t === 'Ui' ? ATTRS.frame : SCRIPTS.includes(t) ? ATTRS.script : /Texture$/.test(t) ? ATTRS.Texture : ['name', 'parentKey', 'inherits']);
      return { suggestions: list.map(a2 => ({ label: a2, kind: monaco.languages.CompletionItemKind.Property, insertText: a2 + '="$1"', insertTextRules: 4, range, command: { id: 'editor.action.triggerSuggest' } })) };
    }
    if (inTag && inTag.nameOnly) {
      const p = parent;
      let list = p ? (ELEMENTS[p] || []) : ['Ui'];
      if (p && (FRAME_TAGS.has(p) || (d && d.templates.has(p.toLowerCase())))) list = [...ELEMENTS.frame, ...(ELEMENTS[p] || [])];
      if (p === 'Ui' || p === 'Frames') list = [...list, ...(d ? Array.from(d.templates.values()).filter(t => t.intrinsic).map(t => t.el.getAttribute('name')) : [])];
      return { suggestions: list.map(n => ({ label: n, kind: monaco.languages.CompletionItemKind.Class, insertText: n, range })) };
    }
    return { suggestions: [] };
  }
});

monaco.languages.registerHoverProvider('xml', {
  provideHover(model, pos) {
    const d = ctx.data; if (!d) return null;
    const w = model.getWordAtPosition(pos); if (!w) return null;
    const line = model.getLineContent(pos.lineNumber);
    const m = /([\w:]+)\s*=\s*"[^"]*$/.exec(line.slice(0, w.startColumn - 1));
    if (!m) return null;
    if (m[1] === 'inherits') {
      const t = d.templates.get(w.word.toLowerCase());
      if (t) return { contents: [{ value: '**' + w.word + '** — ' + t.el.tagName + ' template\n\nFrom `' + t.source + '`' }] };
      const f = d.fonts.get(w.word.toLowerCase());
      if (f) { const fi = d.fontInfo(w.word); return { contents: [{ value: '**' + w.word + '** — font object' + (fi ? ` (${fi.file}, ${fi.height})` : '') }] }; }
    }
    if (m[1] === 'atlas') {
      const line2 = line.slice(w.startColumn - 1);
      const name = (/^[^"]*/.exec(line.slice(line.lastIndexOf('"', w.startColumn - 1) + 1)) || [''])[0] || line2;
      const a2 = d.atlas[name.toLowerCase()];
      if (a2) return { contents: [{ value: `**${a2.name}** — atlas ${a2.w}×${a2.h} in file ${a2.file}` }] };
    }
    return null;
  }
});

monaco.languages.registerCompletionItemProvider('toc', {
  provideCompletionItems(model, pos) {
    const line = model.getLineContent(pos.lineNumber).slice(0, pos.column - 1);
    if (!/^##\s*\w*$/.test(line)) return { suggestions: [] };
    const word = model.getWordUntilPosition(pos);
    const range = new monaco.Range(pos.lineNumber, word.startColumn, pos.lineNumber, word.endColumn);
    return { suggestions: TOC_TAGS.map(t => ({ label: t, kind: monaco.languages.CompletionItemKind.Keyword, insertText: t + ': ', range })) };
  }
});

export function lint(model) {
  const lang = model.getLanguageId();
  const marks = [];
  if (lang === 'lua') {
    try { luaparse.parse(model.getValue(), { luaVersion: '5.1', comments: false, encodingMode: 'none' }); }
    catch (e) {
      if (e.line) marks.push({ severity: monaco.MarkerSeverity.Error, message: e.message.replace(/^\[\d+:\d+\]\s*/, ''), startLineNumber: e.line, startColumn: e.column + 1, endLineNumber: e.line, endColumn: e.column + 40 });
    }
  } else if (lang === 'xml') {
    const doc = new DOMParser().parseFromString(model.getValue(), 'text/xml');
    const err = doc.getElementsByTagName('parsererror')[0];
    if (err) {
      const t = err.textContent; const m = /line (\d+) at column (\d+)/.exec(t);
      const ln = m ? +m[1] : 1;
      marks.push({ severity: monaco.MarkerSeverity.Error, message: t.split('\n').find(x => x.trim() && !/^This page/.test(x)) || 'XML error', startLineNumber: ln, startColumn: m ? +m[2] : 1, endLineNumber: ln, endColumn: (m ? +m[2] : 1) + 20 });
    } else if (ctx.data) {
      const lines = model.getValue().split('\n');
      lines.forEach((l, i) => {
        const re = /inherits="([^"]+)"/g; let m;
        while ((m = re.exec(l))) for (const n of m[1].split(',').map(s => s.trim())) {
          if (n && !ctx.data.templates.has(n.toLowerCase()) && !ctx.data.fonts.has(n.toLowerCase()) && !ctx.localTemplates?.has(n.toLowerCase())) {
            const c = l.indexOf(n, m.index) + 1;
            marks.push({ severity: monaco.MarkerSeverity.Warning, message: 'Template "' + n + '" was not found in the game or this addon.', startLineNumber: i + 1, startColumn: c, endLineNumber: i + 1, endColumn: c + n.length });
          }
        }
      });
    }
  }
  monaco.editor.setModelMarkers(model, 'wowdev', marks);
  return marks;
}

export { monaco };
