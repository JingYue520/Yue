# 鲸屿书馆

在 `whale-house/books/` 建一个子文件夹就会有一个新学科分类。将 `.md`、`.txt`、`.pdf` 或 `.html` 放进去，在项目根目录运行 `node tools/sync-books.mjs` 即可自动上架。子目录会递归扫描，任意层级的 `README.md` 都会跳过，空分类也会显示。

- Markdown 或 TXT 的标题取自 frontmatter 中的 `title`、开头的 `# 标题` 或文件名。可选字段有 `titleEn`、`summary`、`summaryEn`、`tags: [API, Python]`、`kind: reading`、`slug` 以及两阶段的 `child`、`teen` 评语。frontmatter 支持平铺字段，也允许将 tags 写成缩进列表。
- 同目录同文件名的 PDF、HTML 会作为笔记附带的原书。可以在笔记写 `original: reference.pdf` 指定不同文件名。单独放入的 PDF、HTML 也会成为一条目录记录，原件由浏览器打开。全文检索范围是 Markdown 与 TXT。要让原书内容可搜索，请另附摘要或笔记。
- 可用 `_category.json` 设置 `name`、`nameEn`、`color`（六位十六进制）与 `order`。省略时使用文件夹名和默认排序。
- 生成的 `src/books-library.js` 与站点一起提交和部署。发布前确认书库里只包含你有权公开的材料。仓库元数据另用 `node tools/sync-github-repos.mjs OWNER/REPO` 刷新，浏览器读取本地快照。

## 上架导读和长篇

- `kind: guide` 用于导读，`kind: essay` 用于实战手记。用 `author` 标作者、`lead` 写推荐语、`quote` 收录核实过的短引句。请勿把改写的介绍放入原句栏。
- `url` 填 HTTPS 网址。按来源填写 `provider`，微信读书阅读页用 `weread`，仅有作品资料用 `catalog`，原书官网用 `publisher`，论文用 `paper`，配套代码用 `code`，官方文档用 `docs`。
- `kind: volume` 用于获授权或已进入公版的完整原著。元数据结束后直接用 `## 第一回 回目` 起章，正文用空行分段，后续章节也只用二级标题。本站《三国演义》《西游记》采用 Project Gutenberg 第 23950、23962 号电子书，具体来源见各书头部。
- 运行同步脚本后，目录与 `src/volume-*.js` 须一起部署。书馆首页搜书目信息、回目、导读和笔记，选入全本后再加载正文并提供书内查找。简繁搜索采用这两部原著常用字的单字映射，保留底本字形。
