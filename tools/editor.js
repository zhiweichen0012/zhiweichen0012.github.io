(() => {
  "use strict";
  const $ = (id) => document.getElementById(id),
    keys = Object.keys(Site.schema);
  const local =
    location.protocol === "file:" ||
    ["127.0.0.1", "localhost", "[::1]"].includes(location.hostname);
  if (!local) {
    document.querySelector("main").textContent =
      "请在电脑上打开克隆目录中的 tools/editor.html 维护内容。此页面不提供远程写入。";
    return;
  }
  const data = window.YS,
    dirty = new Set(),
    downloaded = new Set(),
    positions = {};
  const sections = {
    news: "news",
    publications: "publications",
    students: "team",
    profile: "profile",
    projects: "projects",
    admissions: "admissions",
    teaching: "teaching",
    service: "service",
  };
  let key = "news",
    dir = null,
    baseline = {},
    previewLang = "zh";
  const fileName = () => key + ".js";
  const schema = () => Site.schema[key];
  const rows = () => (schema().single ? [data[key]] : data[key]);
  const pos = () => positions[key] ?? 0;
  const current = () => rows()[pos()];
  const issues = (k) => Site.errors(k, data[k]).map((e) => Site.schema[k].name + " · " + e);
  const allIssues = () => keys.flatMap(issues);
  const option = (select, value, label) => select.add(new Option(label, value));
  function say(message, error = false) {
    $("status").textContent = message;
    $("status").classList.toggle("error", error);
    $("status").scrollIntoView({ block: "nearest" });
  }
  function state() {
    $("state").textContent = dirty.size
      ? "未写入仓库的栏目 · " +
        [...dirty]
          .map((k) => Site.schema[k].name + (downloaded.has(k) ? "（已导出）" : ""))
          .join("、")
      : "当前没有未保存的修改";
    $("save").hidden = !dir;
    $("mode").textContent = dir
      ? "已连接 " + dir.name + "。保存时只写入当前栏目。请在推送前检查 git diff。"
      : "下载后，请用新文件替换仓库 content/ 中的同名文件。" +
        (window.showDirectoryPicker
          ? "如需直接保存，请在编辑前连接文件夹。"
          : "如需直接保存，可使用桌面版 Chrome 或 Edge。");
  }
  function changed() {
    dirty.add(key);
    downloaded.delete(key);
    $("status").textContent = "";
    state();
  }
  function title(row) {
    if (schema().single) return schema().name;
    if (key === "news") return row.date + "  " + (row.kind === "text" ? row.zh : row.venue);
    if (key === "publications") return row.date + "  " + row.short + "  " + row.title;
    if (key === "students")
      return (row.name?.zh || row.name?.en || "新学生") +
        (row.graduated ? " · " + row.graduated + " 届" : row.year ? " · " + row.year + " 级" : "");
    return row.label?.zh || row.zh;
  }
  function list() {
    const root = $("records"),
      query = $("search").value.toLowerCase().trim();
    root.replaceChildren();
    $("listTitle").textContent = schema().name + " · " + rows().length;
    const entries = rows().map((r, i) => ({ r, i }));
    if (["news", "publications"].includes(key)) entries.sort((a, b) => Site.newer(a.r, b.r));
    if (key === "students") entries.sort((a, b) => Site.studentOrder(a.r, b.r));
    for (const { r, i } of entries) {
      if (query && !JSON.stringify(r).toLowerCase().includes(query)) continue;
      const b = document.createElement("button"),
        s = (title(r) || "").trim() || "新记录";
      b.textContent = s.length > 65 ? s.slice(0, 65) + "…" : s;
      b.title = s;
      b.classList.toggle("current", pos() === i);
      b.setAttribute("aria-pressed", String(pos() === i));
      b.onclick = () => {
        positions[key] = i;
        draw();
      };
      root.append(b);
    }
  }
  function draw() {
    state();
    list();
    $("target").textContent = "content/" + fileName();
    $("hint").textContent = schema().hint;
    $("actions").hidden = schema().single || !current();
    $("add").hidden = $("search").hidden = !!schema().single;
    $("up").hidden = $("down").hidden = key === "students";
    const manualOrder = !["news", "publications", "students"].includes(key);
    $("up").textContent = manualOrder ? "上移" : "按文件顺序上移";
    $("down").textContent = manualOrder ? "下移" : "按文件顺序下移";
    $("up").disabled = pos() <= 0;
    $("down").disabled = pos() >= rows().length - 1;
    const form = $("fields");
    form.replaceChildren();
    if (!current()) {
      form.textContent = "本栏目为空，可新增记录。";
      return;
    }
    const row = current();
    for (const [k, label, type, optional] of Site.fields(key, row)) {
      const container = document.createElement("label");
      container.className = "field";
      container.textContent = label + (optional ? "（选填）" : "");
      const input = document.createElement(
        typeof type === "object" ? "select" : type === "area" ? "textarea" : "input",
      );
      input.name = k;
      if (input.tagName === "SELECT")
        for (const [v, title] of Object.entries(type)) option(input, v, title);
      if (input.tagName === "TEXTAREA") input.rows = k.startsWith("bio.") ? 10 : 3;
      if (["month", "date", "year", "int"].includes(type))
        input.inputMode = type === "month" || type === "date" ? "text" : "numeric";
      input.value = Site.get(row, k);
      input.oninput = () => {
        Site.set(row, k, input.value);
        changed();
        list();
        if (k === "kind") draw();
      };
      container.append(input);
      form.append(container);
    }
  }
  function confirmReplace(message) {
    return window.confirm(message + " 当前未保存的修改将丢失。");
  }
  function resetView() {
    $("search").value = "";
    $("proof").hidden = true;
    draw();
  }
  for (const k of keys) {
    option($("category"), k, Site.schema[k].name);
    if (!data[k] || (!Site.schema[k].single && !Array.isArray(data[k]))) {
      say("无法读取 content/" + k + ".js，请恢复有效文件后重新打开。", true);
      document.querySelectorAll("button,select").forEach((b) => (b.disabled = true));
      return;
    }
  }
  $("category").onchange = (e) => {
    key = e.target.value;
    resetView();
  };
  $("search").oninput = list;
  $("add").onclick = () => {
    data[key].unshift(Site.fresh(key));
    positions[key] = 0;
    changed();
    resetView();
    $("fields").querySelector("input,select,textarea")?.focus();
  };
  $("remove").onclick = () => {
    if (!confirm("从草稿删除这条记录？\n" + title(current()))) return;
    rows().splice(pos(), 1);
    positions[key] = Math.max(0, pos() - 1);
    changed();
    draw();
  };
  function move(delta) {
    const i = pos(),
      j = i + delta,
      r = rows();
    if (j < 0 || j >= r.length) return;
    [r[i], r[j]] = [r[j], r[i]];
    positions[key] = j;
    changed();
    draw();
  }
  $("up").onclick = () => move(-1);
  $("down").onclick = () => move(1);
  function valid(all = false) {
    const errors = all ? allIssues() : issues(key);
    if (errors.length) {
      say(errors.join("\n"), true);
      return false;
    }
    return true;
  }
  $("check").onclick = () => {
    if (valid(true)) say("全部栏目通过格式检查。请在预览中核对内容、作者署名及链接。");
  };
  function clean(k, obj) {
    const trim = (v) =>
      typeof v === "string"
        ? v.trim()
        : v && typeof v === "object"
          ? Object.fromEntries(Object.entries(v).map(([a, b]) => [a, trim(b)]))
          : v;
    const one = (row) => {
      const result = trim(row);
      if (k === "students" && !result.sortSurname) delete result.sortSurname;
      if (k === "news")
        for (const field of row.kind === "text" ? ["count", "venue"] : ["en", "zh"])
          delete result[field];
      for (const field of ["url", "scholar"])
        if (result[field] === "" && !(k === "students" || k === "teaching")) delete result[field];
      return result;
    };
    if (Site.schema[k].single) return one(obj);
    const cleaned = obj.map(one);
    return k === "students" ? cleaned.sort(Site.studentOrder) : cleaned;
  }
  const exportText = (k) => Site.serialize(k, clean(k, data[k]));
  $("download").onclick = () => {
    if (!valid()) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([exportText(key)], { type: "application/octet-stream" }));
    a.download = fileName();
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    downloaded.add(key);
    state();
    say(
      "请确认下载成功，并用下载文件替换本地仓库的 content/" +
        fileName() +
        "。若浏览器添加数字后缀，请恢复原文件名。替换后刷新主页检查。",
    );
  };
  $("import").onclick = () => $("file").click();
  $("file").onchange = async (e) => {
    const f = e.target.files[0],
      k = key;
    e.target.value = "";
    if (!f) return;
    try {
      const next = Site.parse(k, await f.text()),
        problems = Site.errors(k, next);
      if (problems.length) throw Error(problems.join("\n"));
      if (dirty.has(k) && !confirmReplace("替换当前栏目？")) return;
      data[k] = next;
      positions[k] = 0;
      dirty.add(k);
      downloaded.delete(k);
      resetView();
      say("已载入本地文件。保存或下载后再更新仓库。");
    } catch (err) {
      say(err.message, true);
    }
  };
  // 文件夹模式先读取磁盘基线。若其他程序修改了同一文件，拒绝静默覆盖。
  $("connect").hidden = !window.showDirectoryPicker;
  $("connect").onclick = async () => {
    try {
      let handle = await window.showDirectoryPicker({ mode: "readwrite" });
      try {
        handle = await handle.getDirectoryHandle("content");
      } catch (e) {
        if (e.name !== "NotFoundError") throw e;
      }
      const next = {},
        raw = {};
      for (const k of keys) {
        const f = await handle.getFileHandle(k + ".js");
        raw[k] = await (await f.getFile()).text();
        next[k] = Site.parse(k, raw[k]);
        const problems = Site.errors(k, next[k]);
        if (problems.length) throw Error(k + " · " + problems.join("\n"));
      }
      if (dirty.size && !confirmReplace("连接将重新加载全部栏目。建议先下载草稿。是否继续？"))
        return;
      dir = handle;
      baseline = raw;
      Object.assign(data, next);
      dirty.clear();
      downloaded.clear();
      for (const k of keys) positions[k] = 0;
      resetView();
      say("已从所选文件夹读取最新内容。");
    } catch (e) {
      if (e.name !== "AbortError")
        say("无法连接。请选择本版仓库或 content 文件夹，也可使用下载功能。 " + e.message, true);
    }
  };
  $("save").onclick = async () => {
    if (!dir || !valid()) return;
    const k = key,
      text = exportText(k);
    $("save").disabled = true;
    try {
      const f = await dir.getFileHandle(k + ".js");
      if ((await (await f.getFile()).text()) !== baseline[k])
        throw Error("磁盘上的版本已变化。请先下载草稿，重新连接并合并修改。");
      const writer = await f.createWritable();
      await writer.write(text);
      await writer.close();
      if ((await (await f.getFile()).text()) !== text)
        throw Error("保存后内容不一致，请核对磁盘文件。");
      baseline[k] = text;
      if (exportText(k) === text) dirty.delete(k);
      downloaded.delete(k);
      state();
      say("已写入并核对 content/" + k + ".js。请刷新首页并检查 Git 差异。");
    } catch (e) {
      say("保存未完成。" + e.message + " 可改用下载。", true);
    } finally {
      $("save").disabled = false;
    }
  };
  let snapshot = null;
  function preview(lang) {
    if (!valid(true)) return;
    previewLang = lang;
    snapshot = {
      type: "ys-preview",
      section: sections[key],
      data: Object.fromEntries(keys.map((k) => [k, clean(k, data[k])])),
    };
    $("proof").hidden = false;
    $("frame").src = "../index.html?preview=1&lang=" + lang;
    $("proof").scrollIntoView({ block: "start" });
  }
  window.addEventListener("message", (e) => {
    if (e.source !== $("frame").contentWindow || !snapshot) return;
    if (e.data?.type === "ys-ready") e.source.postMessage(snapshot, "*");
    if (e.data?.type === "ys-language") preview(e.data.lang === "en" ? "en" : "zh");
  });
  $("preview").onclick = () => preview(previewLang);
  $("english").onclick = () => preview("en");
  $("chinese").onclick = () => preview("zh");
  $("width").onclick = () => $("frame").classList.toggle("narrow");
  $("close").onclick = () => {
    $("proof").hidden = true;
    $("preview").focus();
  };
  window.addEventListener("beforeunload", (e) => {
    if (dirty.size) {
      e.preventDefault();
      e.returnValue = "";
    }
  });
  draw();
})();
