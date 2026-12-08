/* 共用的字段定义、校验和格式化。日常更新只需编辑 content/。 */
window.YS = {};
window.Site = (() => {
  "use strict";
  const pair = (key, label, type = "text", optional = false) =>
    ["zh", "en"].map((l) => [
      key ? key + "." + l : l,
      label + (l === "zh" ? "（中文）" : "（英文）"),
      type,
      optional,
    ]);
  const link = ["url", "相关网页", "url", true];
  const groups = { phd: "博士研究生", master: "硕士研究生", undergraduate: "本科生" };
  const schema = {
    news: {
      name: "近期动态",
      hint: "录用消息只需填写日期、类型、篇数及刊会名称，自动生成双语句子。其他消息选择“自定义”。同月可填写具体日控制顺序。",
      fields: [
        ["date", "日期，如 2026.12 或 2026.12.07", "month"],
        ["kind", "动态类型", { conference: "会议录用", journal: "期刊录用", text: "自定义" }],
        ["count", "论文篇数", "int"],
        ["venue", "会议及年份，或期刊名"],
        ...pair("", "动态正文", "area"),
        link,
      ],
    },
    publications: {
      name: "代表论文",
      hint: "论文题名以纯文本显示，无需填写链接。每篇只填一次，按日期倒序展示。英文作者用逗号分隔，支持全名或缩写。共同一作加 †，通讯作者加 *。长名单自动省略，保留本人署名。",
      fields: [
        ["date", "发表日期，如 2026、2026.09 或 2026.09.15", "date"],
        ["title", "论文题名", "area"],
        ["authors", "作者（按原文顺序），如 Zhiwei Chen*, Yiran Nie", "area"],
        ["venue", "期刊或会议全称"],
        ["short", "简称，如 ECCV"],
        [
          "details",
          "卷期、页码，不含年份或末尾句号，如 vol. 47, no. 6, pp. 4878–4896",
          "text",
          true,
        ],
      ],
    },
    students: {
      name: "学术团队",
      hint: "各组按入学年份从早到晚排列，同级按姓氏拼音排序。默认取英文姓名的最后一词，特殊写法可填写排序用姓氏。填写毕业年份后自动移入“已毕业学生”，按毕业年份从新到旧排列。文件内信息均可公开读取。",
      fields: [
        ["group", "培养层次", groups],
        ...pair("name", "姓名"),
        ["sortSurname", "排序用姓氏拼音（通常留空，复姓或姓在前时可填写）", "text", true],
        ["year", "入学年份（如 2025 表示 2025 级）", "year"],
        ...pair("research", "研究方向", "text", true),
        ["email", "公开邮箱", "email", true],
        ["url", "个人主页", "url", true],
        ["graduated", "毕业年份（在校留空）", "year", true],
        ...pair("destination", "毕业去向", "text", true),
      ],
    },
    profile: {
      name: "个人信息",
      single: true,
      hint: "简介用空行分段。网页链接写为 [显示文字](https://...)。照片替换 assets/profile.png，标志替换 assets/yuanshi.png。",
      fields: [
        ...pair("name", "姓名"),
        ...pair("position", "职务"),
        ...pair("unit", "单位"),
        ["email", "主邮箱", "email"],
        ["email2", "备用邮箱", "email", true],
        ["scholar", "Google Scholar 主页", "scholar"],
        ["dblp", "DBLP", "url", true],
        ["github", "GitHub", "url", true],
        ...pair("bio", "个人简介", "area"),
        ["newsLimit", "首页动态条数", "int"],
      ],
    },
    projects: {
      name: "主持科研项目",
      hint: "只列资助类别和执行期。使用上下移动调整顺序。",
      fields: [["period", "执行期，如 2026–2028"], ...pair("", "资助类别")],
    },
    admissions: {
      name: "招生与科研指导",
      single: true,
      hint: "联系说明中的 {email} 自动引用主邮箱。保留 [电子邮件](mailto:{email}) 可直接发起邮件。",
      fields: [
        ...pair("masters", "硕士招生", "area"),
        ...pair("undergraduate", "本科生指导", "area"),
        ...pair("contact", "联系说明", "area"),
      ],
    },
    teaching: {
      name: "课程教学",
      hint: "按文件顺序展示。可附课程网站。",
      fields: [...pair("", "课程名称"), link],
    },
    service: {
      name: "学术服务",
      hint: "每个类别一条记录。正文可换行，用 *文字* 标记斜体。",
      fields: [...pair("label", "类别"), ...pair("", "内容", "area")],
    },
  };
  const get = (obj, key) => key.split(".").reduce((v, k) => v?.[k], obj) ?? "";
  function set(obj, key, value) {
    const parts = key.split("."),
      last = parts.pop();
    for (const part of parts) obj = obj[part] ?? (obj[part] = {});
    obj[last] = value;
  }
  function fields(key, row) {
    return schema[key].fields.filter(
      ([k]) =>
        key !== "news" ||
        !["count", "venue", "en", "zh"].includes(k) ||
        (row.kind === "text" ? ["en", "zh"] : ["count", "venue"]).includes(k),
    );
  }
  function fresh(key) {
    const obj = {};
    for (const [k, , type] of schema[key].fields)
      set(obj, k, typeof type === "object" ? Object.keys(type)[0] : "");
    if (key === "news") obj.count = "1";
    if (key === "students") obj.group = "master";
    return obj;
  }
  function validDate(s) {
    if (!/^[12]\d{3}(\.(0[1-9]|1[0-2])(\.(0[1-9]|[12]\d|3[01]))?)?$/.test(s)) return false;
    const [y, m = 1, d = 1] = s.split(".").map(Number);
    return new Date(Date.UTC(y, m - 1, d)).getUTCDate() === d;
  }
  function web(url, scholar = false) {
    try {
      const u = new URL(url);
      return (
        /^https?:$/.test(u.protocol) &&
        !u.username &&
        !u.password &&
        (!scholar || /^scholar\.google\.[a-z.]+$/.test(u.hostname))
      );
    } catch {
      return false;
    }
  }
  const mail = (s) => /^[^\s@<>"?&#]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(s);
  function errors(key, data) {
    const list = schema[key].single ? [data] : data,
      problems = [],
      seen = new Set();
    if (!Array.isArray(list)) return ["文件未加载或应为列表"];
    list.forEach((row, i) => {
      const bad = (msg) => problems.push("第 " + (i + 1) + " 条 · " + msg);
      if (!row || typeof row !== "object" || Array.isArray(row)) {
        bad("缺少有效记录");
        return;
      }
      for (const [k, label, type, optional] of fields(key, row)) {
        const v = get(row, k);
        if (
          typeof v !== "string" &&
          !(typeof v === "number" && ["year", "int", "date"].includes(type))
        ) {
          bad(label + " 应为文本");
          continue;
        }
        const s = String(v).trim();
        if (!s) {
          if (!optional) bad("请填写" + label);
          continue;
        }
        if (typeof type === "object" && !Object.hasOwn(type, s)) bad(label + " 不在选项中");
        if (type === "year" && !/^[12]\d{3}$/.test(s)) bad(label + " 应为四位年份");
        if (
          (type === "date" || type === "month") &&
          (!validDate(s) || (type === "month" && s.length < 7))
        )
          bad("日期无效，请使用英文句点及两位月、日");
        if (type === "int" && !/^[1-9]\d{0,3}$/.test(s)) bad(label + " 应为正整数（最多四位）");
        if (type === "email" && !mail(s)) bad("邮箱格式有误");
        if ((type === "url" || type === "scholar") && !web(s, type === "scholar"))
          bad(label + " 地址无效");
      }
      if (key === "students") {
        if (row.graduated && Number(row.graduated) < Number(row.year)) bad("毕业年份早于入学年份");
        for (const k of ["research", "destination"]) {
          if (Boolean(row[k]?.en) !== Boolean(row[k]?.zh))
            bad((k === "research" ? "研究方向" : "毕业去向") + " 请填写中英文两个版本");
        }
        if (!row.graduated && row.destination?.en) bad("填写去向时也请填写毕业年份");
        if (!row.graduated && !row.email) bad("请填写在校学生的公开邮箱");
      }
      if (key === "publications") {
        const title = String(row.title).trim().toLowerCase();
        if (seen.has(title)) bad("论文题名重复");
        seen.add(title);
      }
    });
    return problems;
  }
  const newer = (a, b) => String(b.date).localeCompare(String(a.date));
  // 两种语言和本地表单共用同一排序。以本人英文署名中的姓为准，避免多音姓误读。
  const levels = Object.keys(groups);
  const alphabet = new Intl.Collator("en", { sensitivity: "base", ignorePunctuation: true });
  const pinyin = new Intl.Collator("zh-Hans-u-co-pinyin");
  function surname(row) {
    const name = (row.name?.en || "").trim();
    return row.sortSurname?.trim() || (name.includes(",") ? name.split(",")[0] : name.split(/\s+/).pop());
  }
  function studentOrder(a, b) {
    const left = Boolean(a.graduated), right = Boolean(b.graduated);
    if (left !== right) return left ? 1 : -1;
    const rank = left
      ? Number(b.graduated) - Number(a.graduated)
      : levels.indexOf(a.group) - levels.indexOf(b.group) || Number(a.year) - Number(b.year);
    return rank ||
      alphabet.compare(surname(a), surname(b)) ||
      alphabet.compare((a.name?.en || "").trim(), (b.name?.en || "").trim()) ||
      pinyin.compare(a.name?.zh || "", b.name?.zh || "");
  }
  function shortName(raw) {
    const parts = raw.replace(/[†*]/g, "").trim().split(/\s+/);
    const last = parts.pop();
    const initials = parts.map((p) =>
      p
        .split("-")
        .map((x) => Array.from(x)[0]?.toUpperCase() + ".")
        .join("-"),
    );
    return [...initials, last].join(" ");
  }
  function authorList(raw, owner) {
    const names = raw
      .split(/[,，;；]/)
      .map((s) => s.trim())
      .filter(Boolean);
    const result = names.map((s, i) => ({
      name: shortName(s),
      marks: (s.includes("†") ? "†" : "") + (s.includes("*") ? "*" : ""),
      self:
        s.replace(/[†*]/g, "").trim().toLowerCase() === owner.toLowerCase() ||
        s.replace(/[†*]/g, "").trim() === shortName(owner),
      index: i,
    }));
    if (result.length <= 4) return result;
    const keep = result.slice(0, 3);
    const self = result.find((x) => x.self);
    if (self && self.index >= 3) {
      if (self.index > 3) keep.push({ gap: true });
      keep.push(self);
    }
    if (keep[keep.length - 1].index < result.length - 1) keep.push({ more: true });
    return keep;
  }
  function announcement(n, lang) {
    if (n.kind === "text") return n[lang];
    const count = Number(n.count),
      word =
        ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"][
          count
        ] || count;
    const name = n.kind === "journal" ? "*" + n.venue + "*" : n.venue;
    return lang === "zh"
      ? count + " 篇论文获 **" + name + "** 录用。"
      : word + (count === 1 ? " paper was" : " papers were") + " accepted by **" + name + "**.";
  }
  // 文件是普通脚本，双击 index.html 也能加载。编辑器只解析 JSON，不执行导入文件。
  const serialize = (key, data) =>
    "window.YS." + key + " = " + JSON.stringify(data, null, 2) + ";\n";
  function parse(key, text) {
    const m = text.trim().match(/^window\.YS\.(\w+)\s*=\s*([\s\S]+?)\s*;?$/);
    if (!m || m[1] !== key) throw Error("请选择本版 content/" + key + ".js");
    return JSON.parse(m[2]);
  }
  return {
    schema,
    get,
    set,
    fields,
    fresh,
    errors,
    newer,
    studentOrder,
    authorList,
    announcement,
    serialize,
    parse,
    web,
    mail,
  };
})();
