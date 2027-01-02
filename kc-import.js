/* Bring your chats along: the file ChatGPT or Claude gives you when you export your data (a .zip, or conversations.json inside it),
   or a chat file from another device with KC. Everything is read on this device; nothing is uploaded. Loaded when a file is chosen. */
(function () {
  "use strict";
  const MAX_CHATS = 3000, MAX_TEXT = 60000, text = s => String(s == null ? "" : s).replace(/\u0000/g, "").trim().slice(0, MAX_TEXT), time = t => { const n = typeof t === "number" ? (t < 1e12 ? t * 1000 : t) : Date.parse(t || ""); return n > 0 ? Math.round(n) : 0; };
  /* one message: words only. Pictures and files are not in these exports, or only as names. */
  const parts = c => c == null ? "" : typeof c === "string" ? c : Array.isArray(c) ? c.map(parts).filter(Boolean).join("\n\n") : typeof c.text === "string" ? c.text : Array.isArray(c.parts) ? c.parts.map(p => typeof p === "string" ? p : p && typeof p.text === "string" ? p.text : "").filter(Boolean).join("\n\n") : "";
  /* ChatGPT keeps a tree of tries: walk from the last message up to the first */
  function fromGpt(c) {
    const M = c.mapping || {}, out = [], seen = new Set(); let id = c.current_node && M[c.current_node] ? c.current_node : null;
    if (!id) { let best = -1; for (const k in M) if (!(M[k].children || []).length) { const t = time(M[k].message && M[k].message.create_time); if (t > best) { best = t; id = k; } } }
    while (id && M[id] && !seen.has(id)) { seen.add(id); const m = M[id].message, r = m && m.author && m.author.role, k = m && m.content && m.content.content_type;
      if (m && (r === "user" || r === "assistant") && (!k || /^(text|multimodal_text|code)$/.test(k)) && !(m.metadata && m.metadata.is_visually_hidden_from_conversation) && (!m.recipient || m.recipient === "all")) { const x = text(parts(m.content)); if (x) out.push({ role: r, content: x, t: time(m.create_time) }); }
      id = M[id].parent; }
    return out.reverse();
  }
  const fromClaude = c => c.chat_messages.map(m => ({ role: m.sender === "human" ? "user" : "assistant", content: text(m.text || parts((m.content || []).filter(x => x && x.type === "text"))), t: time(m.created_at) })).filter(m => m.content);
  const join = l => l.reduce((o, m) => { const p = o[o.length - 1]; if (p && p.role === m.role) p.content = (p.content + "\n\n" + m.content).slice(0, MAX_TEXT); else o.push(m); return o; }, []);
  function read(data) {
    if (data && data.format === "key-chat-transfer") { if (data.version !== 1 || !Array.isArray(data.chats) || !data.chats.every(c => c && typeof c.id === "string" && typeof c.title === "string" && Array.isArray(c.msgs))) throw new Error("Invalid chat data"); return { from: "KC", chats: data.chats, next: data.next, money: data.money, ways: data.ways, papers: data.papers, invoices: data.invoices, home: data.home }; }
    const list = Array.isArray(data) ? data : data && Array.isArray(data.conversations) ? data.conversations : null; if (!list) throw new Error("There are no chats in this file");
    let from = ""; const chats = [];
    for (const c of list.slice(0, MAX_CHATS)) { if (!c || typeof c !== "object") continue; const gpt = c.mapping && typeof c.mapping === "object", cl = Array.isArray(c.chat_messages); if (!gpt && !cl) continue; from = from || (gpt ? "ChatGPT" : "Claude");
      const msgs = join(gpt ? fromGpt(c) : fromClaude(c)); if (!msgs.length) continue; const id = String(c.conversation_id || c.id || c.uuid || "").replace(/[^\w-]/g, "").slice(0, 60);
      chats.push({ id: "im" + (id || (time(c.create_time || c.created_at).toString(36) + chats.length)), title: text(c.title || c.name).slice(0, 80) || msgs[0].content.slice(0, 60), msgs, updated: time(c.update_time || c.updated_at) || msgs[msgs.length - 1].t || Date.now(), from }); }
    if (!chats.length) throw new Error("There are no chats in this file"); return { from, chats };
  }
  async function file(f) {
    if (f.size > 200000000) throw new Error("File exceeds 200 MB"); const head = new Uint8Array(await f.slice(0, 2).arrayBuffer());
    if (head[0] !== 0x50 || head[1] !== 0x4b) { let j; try { j = JSON.parse(await f.text()); } catch (_) { throw new Error("There are no chats in this file"); } return read(j); }
    const z = await window.kcFiles.unzip(await f.arrayBuffer(), n => /(^|\/)conversations(-\d+)?\.json$/.test(n)), names = Object.keys(z); if (!names.length) throw new Error("There are no chats in this file");
    const td = new TextDecoder(), all = names.sort().map(n => read(JSON.parse(typeof z[n] === "string" ? z[n] : td.decode(z[n])))); return { from: all[0].from, chats: [].concat(...all.map(a => a.chats)) };
  }
  window.kcImport = { file, read };
})();
