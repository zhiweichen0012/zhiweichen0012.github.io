# 陈志威学术主页 · 元矢 24.6

本目录是完整的 GitHub Pages 静态网站。解压后双击 `index.html` 即可浏览。双击 `tools/editor.html` 可在本地用中文表单维护内容。无需安装 Node.js、Python、数据库或启动服务器。

本版使用已确认的石墙学位照。电脑端照片为 148 × 185 像素，右侧依次排列姓名、职务与单位、邮箱及学术链接。手机端将联系方式移到照片下方。点击照片可查看 260 × 325 像素的原尺寸图片，点击关闭或按 Esc 返回。

首次使用请阅读下方“首次替换旧版”。如果已使用方案二十四并更新过资料，请阅读“从方案二十四升级”，保留仓库中的 `content/`。

## 每次更新

1. 将仓库 clone 到本地，或在已有仓库中执行 `git pull --ff-only`。从这份最新目录打开 `tools/editor.html`。
2. **先选择保存方式。** Chrome 或 Edge 显示“连接本地 content 文件夹”时，先单击它，选择本次克隆的 `content` 文件夹并允许读写。连接会重新读取磁盘文件。Safari 可直接进入下一步。
3. 选择栏目。点现有记录进行修改，或点“新增记录”。可以搜索姓名、日期、论文题名。
4. 点“检查全部数据”，再点“预览草稿”。可切换中文、英文和手机宽度。它只预览当前草稿，修改后再次点击预览即可刷新。
5. **逐个保存修改过的栏目。** 已连接文件夹时点“保存至本地仓库”。若其他程序改动了同一文件，表单会停止覆盖。先下载草稿，再重新连接并合并。未连接时点“下载本栏目文件”，将下载的文件放回本地仓库 `content/`，替换同名文件。若浏览器自动添加 `(1)` 或 `.txt`，请恢复原文件名。
6. 重新打开 `index.html`，或刷新已打开的主页。检查中英文和链接，再通过 Git 提交、推送。

草稿保存在当前标签页，关闭或刷新前请保存。下载后，编辑器无法判断文件是否已放回仓库，因此可能仍提示有未保存的修改。确认替换成功即可关闭。不要同时在两个编辑器窗口修改同一文件。

### Git 示例

以下命令在仓库根目录执行。示例假定本次只更新动态和论文，按实际修改调整文件名。

```bash
git status --short
git diff -- content/
git add content/news.js content/publications.js
git diff --cached
git commit -m "Update news and publications"
git push
```

表单没有 GitHub 登录功能，也不会调用 Git 或上传文件。所有提交和发布操作均由您完成。

## 常用操作

### 增加一条动态

选“近期动态”，点击“新增记录”。

- 会议录用或期刊录用只填写日期、篇数、会议及年份或期刊名称。填 `2026.12`、`5`、`AAAI 2027`，会生成 “Five papers were accepted by AAAI 2027.” 和“5 篇论文获 AAAI 2027 录用。”单篇自动使用 `One paper was`。
- 任职、基金、报告、获奖等选择“自定义”，分别填写中英文。相关网页可选。
- 日期使用 `YYYY.MM` 或 `YYYY.MM.DD`。两种语言均只显示年月。同月需要精确排序时可填写日，日期相同按文件顺序，使用上移或下移调整。
- 首页默认只展示最新 5 条。旧记录留在文件中，访客页面不设置“全部动态”或年度归档。数量可在“个人信息”中调整。未显示的旧记录仍随仓库公开。

### 增加一篇代表论文

选“代表论文”，点击“新增记录”。只录入希望展示的论文，通常为第一作者、共同第一作者或通讯作者成果。完整论文目录由 Google Scholar 个人主页提供。

- 日期填正式发表年、年月或完整日期。按日期倒序，不按年份分组。期刊优先用正式卷期日期，尚未编卷可先填在线日期。
- 题名填写完整英文题名。作者按原文顺序用英文逗号分隔，例如 `Shengmin Zhao†, Zhiwei Chen†, Bin He, Qinqin Zhou, Aiwen Jiang, Miaohui Zhang*`。
- `†` 表示共同第一作者，`*` 表示通讯作者，两者均可标记。系统自动将 `Zhiwei Chen` 显示为加粗的 `Z. Chen`。四人以内完整列出，超过四人时缩略名单并保留本人署名。若本人排在末位且中间省略作者，以省略号保留顺序。复姓、特殊拼写及相同姓名缩写请在预览中核对。
- 期刊或会议全称、简称分别填写。卷期页码可留空，例如 `vol. 47, no. 6, pp. 4878–4896` 或 `pp. 435–453`。年份从日期自动取得。
- 论文题名仅显示文字，无需填写链接。栏目标题旁保留 Google Scholar 论文总目录入口。首页没有 PDF、Code、BibTeX 或论文缩略图。
- 录用动态与代表论文独立维护。新增动态不会自动增加论文。个人简介中的论文数量是文字，发表数量跨过相应范围时记得修改。

### 招收学生与毕业去向

选“学术团队”新增学生，填写培养层次、姓名、入学年、研究方向及可公开的邮箱。可选填个人主页。邮箱可点击，团队不展示照片及表头。

- 在校期间，毕业年份和去向留空。在校生按博士、硕士、本科分组，再按入学年排序。
- 毕业后编辑原记录，保留原培养层次和入学年，填写毕业年份及中英文去向。保存后自动移入“已毕业学生 / Alumni”，按毕业年倒序排列。去向暂未确定可留空，之后补填。无需另建名单。
- 没有毕业生时整个栏目隐藏。毕业生默认不展示邮箱，但文件中的邮箱仍可被读取。无需继续公开时请从记录中清除。已提交过的内容仍可能保留在 Git 历史中。

## 文件对照

| 文件 | 内容 |
| --- | --- |
| `content/profile.js` | 姓名、职务、单位、双邮箱、学术链接、双语简介、动态数量 |
| `content/news.js` | 动态及历史记录 |
| `content/publications.js` | 代表论文，中英文共用 |
| `content/students.js` | 在校生和毕业生 |
| `content/projects.js` | 资助类别及执行期，不公开项目题目 |
| `content/admissions.js` | 招生与科研指导、联系说明 |
| `content/teaching.js` | 课程及可选链接 |
| `content/service.js` | 专委会任职、期刊和会议审稿 |
| `assets/profile.png` | 完整照片，按原始比例显示。文件名全部小写 |
| `assets/yuanshi.png` | 原始元矢标志，同时用于导航和浏览器图标 |
| `assets/site.css` | 字体、颜色、页面宽度及移动端样式 |
| `assets/site.js` | 主页显示、语言切换和导航 |
| `assets/common.js` | 表单字段、数据校验及作者和动态格式化 |
| `tools/editor.html` | 本地维护表单入口 |
| `tools/check.cjs` | 可选的本地数据检查脚本 |

也可直接用文本编辑器修改 `content/*.js`。每个文件首行的 `window.YS.栏目名 =` 和末尾分号应保留，中间使用标准 JSON 双引号，不加注释或尾随逗号。建议复制同类记录后改值。简介空行分段，支持 `[姓名](https://...)`。招生联系说明中的 `{email}` 引用主邮箱。学术服务正文用换行分隔条目，可用 `*文字*` 表示斜体。请勿粘贴 HTML。

若已安装 Node.js 18 或更高版本，可在仓库根目录运行 `node tools/check.cjs`。这是可选检查，网站和表单均不依赖 Node.js。

## 从方案二十四升级

先同步并检查本地修改。完整包中的 `content/` 是随本版提供的资料快照。若您已更新论文、动态或学生资料，请保留仓库中的版本。自行修改过的样式和脚本请先对照差异合并。

### 从 24.5 升级

局部更新包只包含 `assets/profile.png`、`assets/site.css` 和 `assets/site.js`。只复制这三个文件到现有仓库的 `assets/` 内，保留其他文件。不要直接用解压出来的整个文件夹替换原目录。

macOS 可在仓库根目录执行以下命令，按实际解压位置修改第一行。

```bash
SOURCE="$HOME/Downloads/yuanshi-24.6-update"
cp "$SOURCE"/assets/{profile.png,site.css,site.js} assets/
open index.html
git status --short
git diff --stat
```

确认中英文页面后，再提交和推送。

```bash
git add assets/profile.png assets/site.css assets/site.js
git diff --cached --stat
git commit -m "Update academic portrait and profile spacing"
git push
```

### 从更早的方案二十四版本升级

从完整包中合并 `assets/`、`tools/` 和 `index.html`，保留当前 `content/`、`.git/` 及域名配置。若从 24.0 升级，可对照新版 `content/profile.js` 和 `content/service.js`，在表单中合并项目表述和期刊简称。旧的 `assets/profile.JPG` 已不再引用。

### 后续更换照片

将新照片保存为 `assets/profile.png`，文件名全部小写。网页会保持照片本身的宽高比，建议优先选用 4∶5 竖照。如果浏览器仍显示旧图，可强制刷新，或同步更新 `assets/site.js` 中照片地址的版本参数。

## 首次替换旧版

1. 从 GitHub 克隆当前仓库。已有本地目录时先同步并检查 `git status`，保留未提交的修改。
2. 在仓库外解压本包。确认打开的是方案二十四。若线上资料在制稿后有变化，请先将新增记录录入新版。旧版数据文件的字段结构不同，不能直接覆盖新版 `content/`。
3. 将解压目录**里面**的文件和子目录合并到仓库根目录。`index.html`、`CNAME`、`assets/`、`content/` 和 `tools/` 应与 `.git/` 同级。不要删除 `.git/`，也不要在仓库内多套一层目录。保留既有 DNS 和 GitHub Pages 配置。`CNAME` 中的域名为 `zwchen.tech`。
4. macOS 可在仓库根目录运行下列命令，按实际解压位置修改第一行。命令会覆盖同名网站文件，保留其余文件和 Git 历史。请先确认备份与路径。

```bash
SOURCE="$HOME/Downloads/yuanshi-24.6"
cp -R "$SOURCE"/{index.html,CNAME,README.md,.nojekyll,assets,content,tools} .
git status --short
```

5. 核对后再提交。下面以现有仓库已配置上游分支为例。若还有其他本地改动，只暂存本次需要的文件。

```bash
git add index.html CNAME README.md .nojekyll assets content tools
git diff --cached --stat
git commit -m "Adopt the bilingual Yuanshi academic homepage"
git push
```

旧版根目录的 `script.js`、`styles.css`、`content/about.js`、`content/site.js`、`content/recruitment.js` 及旧团队照片不会被新版首页引用。可在核实后自行清理。首次迁移只需做一次。以后以最新 clone 的文件为准，避免再次用初始压缩包覆盖新增内容。

## 浏览与排查

- 首次访问默认英文。右上角切换语言，浏览器允许时记住选择。可分享 [英文主页](https://zwchen.tech/?lang=en) 和 [中文主页](https://zwchen.tech/?lang=zh)。指定语言优先。原有 `#about`、`#students`、`#recruitment` 链接仍可定位。
- 导航在窄屏折叠，语言切换始终可见。手机端学生信息分行显示。桌面、移动端和维护预览共用同一套数据。
- 首页和表单均使用本地资源，需启用 JavaScript。论文检索、学术主页等外链需联网，邮件链接需要设备配置邮件应用。
- 若刷新后仍是旧内容，先确认文件确实保存到当前仓库，检查 `git diff` 和发布状态，再尝试强制刷新。若页面提示某个文件出错，核对其格式或从上一次提交恢复该文件后重新编辑。
- 公开站点不提供远程管理入口。源文件会随网站公开，不要写入密码、令牌、未公开论文或不宜公开的个人资料。

