const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function serializeXml(doc, indent = '\t') {
  const out = ['<?xml version="1.0" encoding="UTF-8"?>'];
  const node = (n, d) => {
    const pad = indent.repeat(d);
    if (n.nodeType === 8) { out.push(pad + '<!--' + n.nodeValue + '-->'); return; }
    if (n.nodeType === 4) { out.push(pad + '<![CDATA[' + n.nodeValue + ']]>'); return; }
    if (n.nodeType === 3) { const t = n.nodeValue.trim(); if (t) out.push(pad + esc(t).replace(/&quot;/g, '"')); return; }
    if (n.nodeType !== 1) return;
    const attrs = Array.from(n.attributes).map(a => ' ' + a.name + '="' + esc(a.value) + '"').join('');
    const children = Array.from(n.childNodes).filter(c => c.nodeType !== 3 || c.nodeValue.trim());
    if (!children.length) { out.push(pad + '<' + n.tagName + attrs + '/>'); return; }
    if (children.length === 1 && (children[0].nodeType === 3 || children[0].nodeType === 4)) {
      const c = children[0];
      if (c.nodeType === 4 || c.nodeValue.includes('\n')) {
        out.push(pad + '<' + n.tagName + attrs + '>');
        if (c.nodeType === 4) out.push('<![CDATA[' + c.nodeValue + ']]>'); else out.push(c.nodeValue.replace(/^\s*\n|\s+$/g, ''));
        out.push(pad + '</' + n.tagName + '>');
      } else out.push(pad + '<' + n.tagName + attrs + '>' + esc(c.nodeValue).replace(/&quot;/g, '"') + '</' + n.tagName + '>');
      return;
    }
    out.push(pad + '<' + n.tagName + attrs + '>');
    for (const c of children) node(c, d + 1);
    out.push(pad + '</' + n.tagName + '>');
  };
  for (const c of Array.from(doc.childNodes)) node(c, 0);
  return out.join('\r\n') + '\r\n';
}

export const UI_HEADER = '<Ui xmlns="http://www.blizzard.com/wow/ui/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.blizzard.com/wow/ui/ https://raw.githubusercontent.com/Gethe/wow-ui-source/live/Interface/AddOns/Blizzard_SharedXML/UI.xsd">';
