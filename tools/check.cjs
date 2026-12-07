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
process.exitCode = failures ? 1 : 0;
