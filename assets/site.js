(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const params = new URLSearchParams(location.search);
  const preview = window.parent !== window && params.get("preview") === "1";
  let lang = params.get("lang");
  try {
    if (!["en", "zh"].includes(lang)) lang = localStorage.getItem("yuanshi.language");
    if (!preview && ["en", "zh"].includes(lang)) localStorage.setItem("yuanshi.language", lang);
  } catch {
    /* Private browsing may disable storage. Explicit language links still work. */
  }
  lang = lang === "zh" ? "zh" : "en";
  const zh = lang === "zh",
    t = (en, cn) => (zh ? cn : en);
  const esc = (v) =>
    String(v ?? "").replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  function link(href, label, cls = "") {
    const external = Site.web(href);
    if (
      !external &&
      !(href.startsWith("mailto:") && Site.mail(href.slice(7))) &&
      !/^#[a-z-]+$/.test(href)
    )
      return label;
    return `<a class="${cls}" href="${esc(href)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${label}</a>`;
  }
  const email = (s) => link("mailto:" + s, esc(s));
  // Only the documented inline markup is interpreted. Raw HTML remains plain text.
  function rich(text) {
    const token = /(\[[^\]\n]+\]\([^) \n]+\)|\*\*\*[^*\n]+\*\*\*|\*\*[^*\n]+\*\*|\*[^*\n]+\*|\n)/g;
    return text
      .split(token)
      .map((s, i) => {
        if (i % 2 === 0) return esc(s);
        if (s === "\n") return "<br>";
        if (s.startsWith("[")) {
          const j = s.indexOf("](");
          return link(s.slice(j + 2, -1), esc(s.slice(1, j)));
        }
        if (s.startsWith("***"))
          return '<span class="accent"><i>' + esc(s.slice(3, -3)) + "</i></span>";
        if (s.startsWith("**")) return '<span class="accent">' + esc(s.slice(2, -2)) + "</span>";
        return "<i>" + esc(s.slice(1, -1)) + "</i>";
      })
      .join("");
  }
  const dots = (items) =>
    items
      .filter(Boolean)
      .map((s, i) => "<span>" + (i ? '<b aria-hidden="true">·</b>' : "") + s + "</span>")
      .join("");
  const nav = [
    ["profile", "Profile", "个人简介"],
    ["publications", "Publications", "代表论文"],
    ["projects", "Funding", "科研项目"],
    ["team", "Research Group", "学术团队"],
    ["teaching", "Teaching", "课程教学"],
    ["service", "Academic Service", "学术服务"],
  ];
  function section(id, title, body, side = "") {
    return body
      ? `<section id="${id}" aria-labelledby="${id}-title"><div class="heading"><h2 id="${id}-title">${title}</h2>${side ? '<div class="side">' + side + "</div>" : ""}</div>${body}</section>`
      : "";
  }
  function profile(p) {
    const contacts = dots([email(p.email), p.email2 && email(p.email2)]);
    const profiles = dots([
      link(p.scholar, "Google Scholar"),
      p.dblp && link(p.dblp, "DBLP"),
      p.github && link(p.github, "GitHub"),
      link("#admissions", t("Admissions and Research Supervision", "招生与科研指导") + " →"),
    ]);
    return `<section id="profile" aria-labelledby="name"><div class="identity">
      <a class="portrait" href="assets/profile.png?v=24.6" aria-haspopup="dialog"
         title="${t("View larger photo", "查看大图")}" aria-label="${esc(p.name[lang])} · ${t("View larger photo", "查看大图")}">
        <img src="assets/profile.png?v=24.6" width="260" height="325" alt="${esc(p.name[lang])}">
      </a>
      <dialog class="photo-view" aria-label="${esc(p.name[lang])}">
        <button type="button" autofocus>${t("Close", "关闭")}</button>
        <img src="assets/profile.png?v=24.6" alt="${esc(p.name[lang])}">
      </dialog>
      <div class="info">
        <div class="who"><h1 id="name">${esc(p.name[lang])}</h1><div>${esc(p.position[lang])}</div><div class="unit">${esc(p.unit[lang])}</div></div>
        <div class="contacts">${contacts}</div>
        <div class="profiles">${profiles}</div>
      </div>
    </div><div class="bio">${p.bio[lang]
      .split(/\n\s*\n/)
      .map((x) => "<p>" + rich(x) + "</p>")
      .join("")}</div></section>`;
  }
  function news(items, limit) {
    const rows = [...items]
      .sort(Site.newer)
      .slice(0, limit)
      .map((n) => {
        const message = rich(Site.announcement(n, lang));
        return `<li><time datetime="${n.date.replaceAll(".", "-")}">${n.date.slice(0, 7)}</time><div>${n.url ? link(n.url, message) : message}</div></li>`;
      })
      .join("");
    return section(
      "news",
      t("Recent News", "近期动态"),
      rows && '<ul class="news">' + rows + "</ul>",
    );
  }
  function authors(raw, owner) {
    return Site.authorList(raw, owner)
      .map((v) => {
        if (v.more) return "<i>et al.</i>";
        if (v.gap) return "…";
        const name = v.self ? "<strong>" + esc(v.name) + "</strong>" : esc(v.name);
        return (
          '<span class="author">' + name + (v.marks ? "<sup>" + v.marks + "</sup>" : "") + "</span>"
        );
      })
      .join(", ");
  }
  function papers(items, p) {
    const list = [...items]
      .sort(Site.newer)
      .map((v) => {
        const detail = v.details?.trim().replace(/[.,]+$/, "");
        return `<li><h3>${esc(v.title)}</h3><div>${authors(v.authors, p.name.en)}</div>
        <div class="citation"><i>${esc(v.venue)}</i> (<strong>${esc(v.short)}</strong>), ${detail ? esc(detail) + ", " : ""}${esc(String(v.date).slice(0, 4))}.</div></li>`;
      })
      .join("");
    const legend =
      '<div class="legend"><span>† ' +
      t("Co-first authors", "共同第一作者") +
      "</span><span>* " +
      t("Corresponding author", "通讯作者") +
      "</span></div>";
    return section(
      "publications",
      t("Representative Publications", "代表论文"),
      list && legend + '<ol class="papers" lang="en">' + list + "</ol>",
      link(p.scholar, t("All publications on Google Scholar ↗", "全部论文（Google Scholar）↗")),
    );
  }
  function projects(items) {
    const rows = items
      .map((v) => "<li><span>" + esc(v[lang]) + "</span><span>" + esc(v.period) + "</span></li>")
      .join("");
    return section(
      "projects",
      t("Research Funding", "主持科研项目"),
      rows && '<ul class="projects">' + rows + "</ul>",
      t("Principal Investigator", ""),
    );
  }
  const degrees = {
    phd: ["Doctoral Students", "博士研究生", "Ph.D.", "博士"],
    master: ["Master’s Students", "硕士研究生", "Master’s", "硕士"],
    undergraduate: ["Undergraduate Students", "本科生", "Bachelor’s", "本科"],
  };
  function member(v) {
    const degree = degrees[v.group],
      alum = Boolean(v.graduated);
    const year = alum
      ? t(degree[2] + ", " + v.graduated, v.graduated + " 届" + degree[3])
      : t(v.year + " cohort", v.year + " 级");
    const name = v.url ? link(v.url, esc(v.name[lang])) : esc(v.name[lang]);
    const detail = (alum ? v.destination : v.research)?.[lang];
    return `<li class="${alum ? "alum" : ""}"><div>${name}<small>${esc(t(" (" + year + ")", "（" + year + "）"))}</small></div>
      ${detail ? '<div class="area">' + esc(detail) + "</div>" : ""}
      ${!alum && v.email ? '<div class="mail">' + email(v.email) + "</div>" : ""}</li>`;
  }
  function team(items) {
    const group = (title, rows) =>
      rows.length
        ? "<h3>" + title + '</h3><ul class="members">' + rows.map(member).join("") + "</ul>"
        : "";
    const current = Object.keys(degrees)
      .map((k) =>
        group(
          t(...degrees[k]),
          items.filter((v) => v.group === k && !v.graduated).sort((a, b) => a.year - b.year),
        ),
      )
      .join("");
    const alumni = group(
      t("Alumni", "已毕业学生"),
      items.filter((v) => v.graduated).sort((a, b) => b.graduated - a.graduated),
    );
    return section("team", t("Research Group", "学术团队"), current + alumni);
  }
  const row = (title, body) => "<div><dt>" + esc(title) + "</dt><dd>" + body + "</dd></div>";
  function admissions(v, p) {
    return section(
      "admissions",
      t("Admissions and Research Supervision", "招生与科研指导"),
      "<dl>" +
        row(t("Master’s Admissions", "硕士研究生招生"), rich(v.masters[lang])) +
        row(t("Undergraduate Research", "本科生科研指导"), rich(v.undergraduate[lang])) +
        "</dl><p>" +
        rich(v.contact[lang].replaceAll("{email}", p.email)) +
        "</p>",
    );
  }
  function render(d) {
    const problems = Object.keys(Site.schema).flatMap((k) =>
      Site.errors(k, d[k]).map((m) => "content/" + k + ".js · " + m),
    );
    const notice = $("#notice");
    notice.hidden = !problems.length;
    notice.textContent = problems.join("\n");
    if (problems.length) return;
    const p = d.profile;
    document.documentElement.lang = t("en", "zh-Hans");
    document.title = p.name[lang] + " | " + p.unit[lang];
    document.querySelector("meta[name=description]").content =
      p.name[lang] +
      " · " +
      p.unit[lang] +
      " · " +
      p.bio[lang]
        .split("\n")[0]
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .slice(0, 170);
    $(".skip").textContent = t("Skip to content", "跳至正文");
    $(".brand").setAttribute("aria-label", t("Back to top", "返回顶部"));
    $("#menu").setAttribute("aria-label", t("Navigation menu", "导航菜单"));
    $("#navigation").setAttribute("aria-label", t("Main navigation", "主导航"));
    $("#language").hreflang = $("#language").lang = t("zh-Hans", "en");
    $("#language span").textContent = t("中文", "English");
    const courses = d.teaching.map((v) => (v.url ? link(v.url, esc(v[lang])) : esc(v[lang])));
    const service = d.service.map((v) => row(v.label[lang], rich(v[lang]))).join("");
    $("#content").innerHTML =
      profile(p) +
      news(d.news, Number(p.newsLimit)) +
      papers(d.publications, p) +
      projects(d.projects) +
      team(d.students) +
      admissions(d.admissions, p) +
      section(
        "teaching",
        t("Teaching", "课程教学"),
        courses.length ? '<div class="courses">' + dots(courses) + "</div>" : "",
      ) +
      section("service", t("Academic Service", "学术服务"), service && "<dl>" + service + "</dl>");
    const photo = $(".photo-view");
    $(".portrait").onclick = (event) => {
      if (!photo.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      photo.showModal();
    };
    photo.onclick = () => photo.close();
    $("#navigation").innerHTML = nav
      .filter(([id]) => document.getElementById(id))
      .map(([id, en, cn]) => link("#" + id, t(en, cn)))
      .join("");
    $("footer").innerHTML =
      "<span>© " +
      new Date().getFullYear() +
      " " +
      esc(p.name[lang]) +
      "</span>" +
      link("#top", t("Back to top ↑", "返回顶部 ↑"));
    track();
  }
  function toggle(open) {
    $(".bar").classList.toggle("open", open);
    $("#menu").setAttribute("aria-expanded", String(open));
  }
  function track() {
    const sections = [...document.querySelectorAll("main > section")];
    if (!sections.length) return;
    const threshold = $(".bar").offsetHeight + 48;
    let current = "profile";
    for (const el of sections) if (el.getBoundingClientRect().top <= threshold) current = el.id;
    // Near the page end several short sections can be visible at once.
    if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
      const target = document.getElementById(location.hash.slice(1));
      current =
        target?.matches("main > section") && target.getBoundingClientRect().top >= $(".bar").offsetHeight - 3
          ? target.id
          : sections[sections.length - 1].id;
    }
    let active = current === "news" ? "profile" : current;
    if (current === "admissions") active = document.getElementById("team") ? "team" : "profile";
    for (const a of $("#navigation").children) {
      if (a.hash === "#" + active) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    }
    const href = "?lang=" + t("zh", "en") + (current === "profile" ? "" : "#" + current);
    if ($("#language").getAttribute("href") !== href) $("#language").setAttribute("href", href);
  }
  $("#menu").addEventListener("click", () => {
    const open = !$(".bar").classList.contains("open");
    toggle(open);
    if (open) $("#navigation a")?.focus({ preventScroll: true });
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#menu")) toggle(false);
    const a = e.target.closest('a[href^="#"]');
    if (a && a.hash === "#top") window.scrollTo(0, 0);
  });
  document.addEventListener("focusin", (e) => {
    if (!e.target.closest(".bar")) toggle(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && $(".bar").classList.contains("open")) {
      toggle(false);
      $("#menu").focus();
    }
  });
  let scheduled = false;
  function onScroll() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        track();
      });
    }
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", () => {
    if (innerWidth > 900) toggle(false);
    onScroll();
  });
  addEventListener("hashchange", onScroll);
  // Older bookmarks used these section names.
  const legacy = {
    students: "team",
    about: "profile",
    recruitment: "admissions",
    funding: "projects",
    group: "team",
  };
  function jump(id) {
    const target = Object.hasOwn(legacy, id) ? legacy[id] : id;
    document.getElementById(target)?.scrollIntoView();
    track();
  }
  addEventListener("hashchange", () => {
    if (Object.hasOwn(legacy, location.hash.slice(1))) jump(location.hash.slice(1));
  });
  try {
    render(window.YS);
  } catch (error) {
    $("#notice").hidden = false;
    $("#notice").textContent = "请检查 content/ 数据文件。 " + error.message;
  }
  if (location.hash) requestAnimationFrame(() => jump(location.hash.slice(1)));
  if (preview) {
    addEventListener("message", (e) => {
      if (e.source !== parent || e.data?.type !== "ys-preview") return;
      render(e.data.data);
      jump(e.data.section);
    });
    $("#language").addEventListener("click", (e) => {
      e.preventDefault();
      parent.postMessage({ type: "ys-language", lang: t("zh", "en") }, "*");
    });
    parent.postMessage({ type: "ys-ready" }, "*");
  }
})();
