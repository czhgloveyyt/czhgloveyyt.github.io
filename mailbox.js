(() => {
  "use strict";

  const root = document.querySelector("#mailbox-content");
  const storageKey = "czhg-yyt-mailbox-v1";
  const maxLength = 300;
  const maxNotes = 500;
  const authors = new Map([["", "未署名"], ["czhg", "czhg"], ["yyt", "yyt"]]);
  const dateFormat = new Intl.DateTimeFormat("zh-CN", { dateStyle: "medium", timeStyle: "short" });

  root.innerHTML = `
    <p class="mailbox-local" id="mailbox-local">留言仅保存在此浏览器。</p>
    <form class="mailbox-compose" aria-describedby="mailbox-local">
      <label class="mailbox-message-label" for="mailbox-message">写便签</label>
      <textarea id="mailbox-message" rows="3" maxlength="${maxLength}" required
        aria-describedby="mailbox-length" placeholder="今天想对你说……"></textarea>
      <div class="mailbox-actions">
        <label class="mailbox-signature" for="mailbox-author">署名
          <select id="mailbox-author">
            <option value="">不署名</option>
            <option value="czhg">czhg</option>
            <option value="yyt">yyt</option>
          </select>
        </label>
        <span id="mailbox-length" class="mailbox-length">0 / ${maxLength}</span>
        <button class="mailbox-submit" type="submit">投进信箱</button>
      </div>
      <p class="mailbox-status" role="status"></p>
    </form>
    <section class="mailbox-history" aria-labelledby="mailbox-history-title">
      <h3 id="mailbox-history-title">收到的便签</h3>
      <p class="mailbox-empty"></p>
      <ol class="mailbox-notes" hidden></ol>
    </section>
  `;

  const form = root.querySelector("form");
  const message = root.querySelector("textarea");
  const author = root.querySelector("select");
  const length = root.querySelector(".mailbox-length");
  const status = root.querySelector(".mailbox-status");
  const empty = root.querySelector(".mailbox-empty");
  const list = root.querySelector(".mailbox-notes");

  function getNotes() {
    const saved = JSON.parse(window.localStorage.getItem(storageKey) ?? "[]");
    if (!Array.isArray(saved)) throw new Error("Invalid mailbox data");
    return saved.filter(note => note && authors.has(note.author)
      && typeof note.text === "string" && note.text.trim() && note.text.length <= maxLength
      && Number.isFinite(note.date) && !Number.isNaN(new Date(note.date).getTime()));
  }

  function render(notes) {
    const items = document.createDocumentFragment();
    for (const note of notes) {
      const item = document.createElement("li");
      item.className = "mailbox-note";
      item.dataset.author = note.author;

      const header = document.createElement("div");
      const signature = document.createElement("span");
      signature.textContent = authors.get(note.author);
      const time = document.createElement("time");
      time.dateTime = new Date(note.date).toISOString();
      time.textContent = dateFormat.format(note.date);
      header.append(signature, time);

      const body = document.createElement("p");
      body.textContent = note.text;
      item.append(header, body);
      items.append(item);
    }
    list.replaceChildren(items);
    list.hidden = notes.length === 0;
    empty.hidden = notes.length > 0;
    empty.textContent = "信箱里还没有便签。";
  }

  function refreshNotes() {
    try {
      render(getNotes());
    } catch {
      render([]);
      empty.textContent = "暂时无法读取这个浏览器里的留言。";
    }
  }

  function showStatus(text, error = false) {
    status.textContent = text;
    status.classList.toggle("mailbox-error", error);
  }

  message.addEventListener("input", () => {
    length.textContent = `${message.value.length} / ${maxLength}`;
    showStatus("");
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    const text = message.value.trim();
    if (!text) {
      showStatus("请先写一点内容。", true);
      message.focus();
      return;
    }

    try {
      const notes = getNotes();
      if (notes.length >= maxNotes) {
        showStatus(`信箱已存满 ${maxNotes} 张便签。`, true);
        return;
      }
      notes.unshift({ author: author.value, text, date: Date.now() });
      window.localStorage.setItem(storageKey, JSON.stringify(notes));
      render(notes);
      message.value = "";
      length.textContent = `0 / ${maxLength}`;
      showStatus("便签已投进信箱。");
    } catch {
      showStatus("暂时无法保存，写好的便签还在输入框里。", true);
    }
  });

  window.addEventListener("storage", event => {
    if (event.key === storageKey || event.key === null) refreshNotes();
  });
  refreshNotes();
})();
