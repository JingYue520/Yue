[![鲸居 · Whale House，点击进入三维个人博客。黄昏的光从阳台照进客厅。](art/loft.jpg)](https://jingyue595.github.io/Yue/whale-house/)

## [🐳 点击进入鲸居 · 3D 个人博客 ↗](https://jingyue595.github.io/Yue/whale-house/)

点上方封面或标题就能走进客厅，无需下载或登录。也可以[直接去书房读书](https://jingyue595.github.io/Yue/whale-house/#/study/books)。

**如果把博客的目录换成一张户型图，你会先推开哪扇门？**

在鲸居，想读点东西就去书房，想看项目就去造物间。也可以哪儿都不去，坐在沙发上，等窗外的天色暗下来。

鲸居用 Three.js 搭建，共两层、14 个空间。想了解这座小屋怎么搭起来的，可以读[技术笔记](#博客精选)，也可以查看[前端源码](whale-house/src/)、[后端与工具](tools/)或[本地运行说明](#源码与本地运行)。

## 在同一张沙发上，等四种天气

![同一机位下的鲸居客厅，从左到右为晴昼、黄昏、星夜和微雨。](art/weather.jpg)

我喜欢黄昏那一格。阳台外的天还是亮的，屋里的颜色已经暖了起来。到了下雨天，透过落地窗看出去，远处的山就淡了。

## 博客精选

[![01 · 三维交互 ｜ 角色怎么绕过茶几？青色折线绕开了桌沿外的碰撞边界。](art/pathfinding.jpg)](notes/pathfinding.md)

**看得见桌沿，为什么还会撞上空气墙？** 把椭圆茶几圈进一个矩形，四个角就凭空多出了一块走不过去的地方。换回椭圆边界后，我用客厅的实际尺寸跑了一遍寻路，最后只留下一个转折点。

[看路线推演与碰撞检测代码 →](notes/pathfinding.md)

[![02 · Three.js ｜ 14 个空间，缓存哪 3 个？书房、客厅和水族馆的微缩剖面。](art/room-cache.jpg)](notes/room-cache.md)

**从客厅走进水族馆，之前的家具还占显存吗？** Three.js 的 `scene.remove()` 只把物体移出场景。鲸居给漫游模式留了三个房间缓存位，淘汰旧房间时，还得分清哪些贴图正被别处复用。

[跟着一次换房读懂 LRU 和资源释放 →](notes/room-cache.md)

[![03 · 大模型 ｜ 多聊一句，多占多少显存？逐层累加注意力的键和值。](art/kv-cache.jpg)](notes/kv-cache.md)

**模型权重没变，对话越长，显存为什么越吃紧？** 假设模型有 32 层、8 个 KV 头，每头 128 维，缓存采用 BF16。每多保留一个 token，就多存 128 KiB 的键和值。聊到 8,192 个 token，仅这一条对话的缓存就要用掉 1 GiB。

[打开书房笔记，自己算一遍显存预算 →](notes/kv-cache.md)

## [🐳 在线打开鲸居个人博客 ↗](https://jingyue595.github.io/Yue/whale-house/)

[进入三维客厅](https://jingyue595.github.io/Yue/whale-house/)　·　[打开鲸屿书馆](https://jingyue595.github.io/Yue/whale-house/#/study/books)

单击即可在支持 WebGL 的浏览器里体验，无需下载。进屋后按 <kbd>Ctrl</kbd> + <kbd>K</kbd> 可以搜索房间和笔记。

## 源码与本地运行

| 想了解什么 | 从这里读起 |
| --- | --- |
| 房间怎样搭建、切换和释放 | [场景调度](whale-house/src/scene.js) · [房间模型](whale-house/src/models.js) · [资源管理](whale-house/src/resource-manager.js) |
| 角色怎样走路、绕开家具 | [寻路算法](whale-house/src/navigation.js) · [角色动作](whale-house/src/character-actions.js) |
| 书库与搜索如何工作 | [书籍原文与笔记](whale-house/books/) · [同步脚本](tools/sync-books.mjs) · [阅读器](whale-house/src/library-ui.js) |
| 留言和排行榜如何保存 | [留言前端](whale-house/src/messages.js) · [Python 留言服务](tools/whale_messages.py) · [本地服务器](tools/whale_server.py) |

<details>
<summary>下载源码、离线体验与本地服务配置</summary>

如需离线访问，请先[下载项目 ZIP](https://github.com/JingYue595/Yue/archive/refs/heads/main.zip) 并解压，再在电脑的文件夹里双击 `whale-house/index.html`。

GitHub Pages 上的留言和排行榜保存在当前浏览器。要运行带共享留言和排行榜的版本，在仓库根目录用 Python 3.10 或更高版本启动服务，然后访问 `http://localhost:8080/`。

```sh
python tools/whale_server.py --host 127.0.0.1 --port 8080
```

前端使用本地 Three.js r160 和经典脚本，无需打包。修改书库后，在根目录运行 `node tools/check-house.mjs` 同步内容并检查房间与寻路。公开版保留三首原创黑胶和本机选歌功能，未附带商业录音、个人数据库或访问密钥。

</details>

---

[回到 JingYue 的主页](https://github.com/JingYue595)　·　[如果是你，会在小屋里添点什么？](https://github.com/JingYue595/Yue/issues/new)
