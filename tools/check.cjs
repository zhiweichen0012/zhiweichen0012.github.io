// 可选检查。只用 Node.js 内置模块，不需要安装依赖。
const fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const root = path.resolve(__dirname, "..");
global.window = {};
require("../assets/common.js");
const S = window.Site;
let failures = 0;
for (const key of Object.keys(S.schema)) {
  try {
    const data = S.parse(key, fs.readFileSync(path.join(root, "content", key + ".js"), "utf8"));
    const issues = S.errors(key, data);
    if (issues.length) throw Error(issues.join("\n"));
    console.log("OK", key, Array.isArray(data) ? data.length : 1);
  } catch (error) {
    failures++;
    console.error(key, error.message);
  }
}
for (const file of [
  "index.html",
  "CNAME",
  "assets/yuanshi.png",
  "assets/profile.png",
  "assets/site.js",
  "assets/site.css",
  "tools/editor.html",
  "tools/editor.js",
]) {
  if (!fs.existsSync(path.join(root, file))) {
    failures++;
    console.error("缺少文件", file);
  }
}
assert.equal(
  S.announcement({ kind: "conference", count: 5, venue: "AAAI 2027" }, "en"),
  "Five papers were accepted by **AAAI 2027**.",
);
assert.equal(S.authorList("Zhiwei Chen*, Yiran Nie", "Zhiwei Chen")[0].name, "Z. Chen");
assert.equal(
  S.authorList("A. He, B. Li, C. Liu, D. Wang, Zhiwei Chen*", "Zhiwei Chen").at(-1).self,
  true,
);
// 同级按姓排序，跨年级先看入学年。毕业生按毕业年倒序。
const student = (en, year, extra = {}) => ({ group: "master", name: { en }, year, ...extra });
const sample = [
  student("Amy Zhu", 2025),
  student("Zoe Zhang", 2025),
  student("Bo He", 2026),
  student("Zeng, Bo", 2025),
  student("Ana Zhang", 2025),
  student("Ou Yang Ming", 2025, { sortSurname: "Ouyang" }),
  student("Alice Chen", 2021, { graduated: 2024 }),
  student("Bo Zhao", 2022, { graduated: 2025 }),
  student("Qin Li", 2022, { graduated: 2025 }),
  student("Yan An", 2024, { group: "undergraduate" }),
  student("Jin Wu", 2026, { group: "phd" }),
];
assert.deepEqual(sample.sort(S.studentOrder).map((v) => v.name.en), [
  "Jin Wu", "Ou Yang Ming", "Zeng, Bo", "Ana Zhang", "Zoe Zhang", "Amy Zhu",
  "Bo He", "Yan An", "Qin Li", "Bo Zhao", "Alice Chen",
]);
process.exitCode = failures ? 1 : 0;
