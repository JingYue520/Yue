---
title: 网络现场 · 浏览器为什么还在显示旧头像
titleEn: HTTP caching in practice
author: 鲸居实验室
kind: essay
tags: 计算机网络, HTTP, CDN, 浏览器
summary: 刚换的头像，朋友已经看到了，你自己却还顶着旧脸。哪一层缓存没松手？
url: https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Guides/Caching
provider: web
---

## 先看请求有没有离开浏览器

个人页刷新后头像还是昨天那张。打开网络面板，保留日志，先别勾选禁用缓存。若传输栏显示 memory cache 或 disk cache，浏览器可能还在有效期内复用旧响应。此时服务端即便已经换好新文件，也收不到这次询问。

## 一次带着凭据的询问

第一次响应把一个表示版本的标签交给浏览器。下次需要验证时，客户端把这个值放进 If-None-Match。资源没变，服务端返回 304，浏览器取出本地正文；变过就返回带新正文和标签的 200。

~~~http
GET /avatar.jpg HTTP/1.1
Host: example.org
If-None-Match: "portrait-v7"
~~~

~~~http
HTTP/1.1 304 Not Modified
ETag: "portrait-v7"
Cache-Control: no-cache
~~~

no-cache 允许保存，但复用前需要验证。no-store 要求别保存本次交换。两个名字很相似，放到断网阅读和隐私页面时差别很大。

## 一次可以回滚的发布

给头像文件加内容版本，例如 avatar.v8.jpg，先把图片发布到各节点，再更新引用它的 HTML。入口页每次验证，带版本的静态文件可以长时间复用。旧文件保留一段时间，仍停在旧页面的浏览器才能正常取图。

| 现象 | 下一步检查 |
| --- | --- |
| 根本没发请求 | 新鲜度、Service Worker |
| 返回 304 仍旧图 | 验证标签是否随内容变化 |
| 返回 200 仍旧图 | 实际响应体、Age、节点版本、页面引用 |

做一个反向实验。让图片地址随版本更新，却让 HTML 保鲜一天。此时新图片即使已经就位，访问者手里的旧地址仍不会自己改变。
