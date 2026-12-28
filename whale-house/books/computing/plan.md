---
title: 数据库现场 · 读懂一张执行计划
titleEn: Reading a query plan
author: 鲸居实验室
kind: essay
tags: 数据库, SQL, 索引, 性能
summary: 数据库以为只会找到一行，开门却涌进来一万行。这张执行计划从哪一步开始算错了？
url: https://www.postgresql.org/docs/current/using-explain.html
provider: web
---

## 给实验做一份偏斜的数据

一间店有九万笔订单，其余一万间店各有一笔。对这两类店铺发出同一个查询，返回量相差九万倍。先在独立 PostgreSQL 会话中建一张临时表。

~~~sql
CREATE TEMP TABLE orders AS
SELECT i AS id, CASE WHEN i <= 90000 THEN 0 ELSE i END AS shop
FROM generate_series(1,100000) AS i;
CREATE INDEX ON orders(shop);
ANALYZE orders;
EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM orders WHERE shop = 0;
EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM orders WHERE shop = 99000;
~~~

## 从叶子往上读

先找扫描节点，对照计划 rows 和 actual rows。多个循环时，实际行数是每次执行的平均值，要乘 loops 才能估计总产出。再看过滤掉多少行、访问多少缓冲区。临时表使用 local 缓冲区，别只盯 shared。

## 为什么建了索引还扫全表

取一笔订单时，定位少量索引页再访问堆页通常很便宜。取九成数据时，读索引之后仍可能访问几乎全部堆页。顺序读取有时反而更省。实际计划取决于数据布局、统计信息和成本设置，不能靠节点名称判断好坏。

| 观察 | 可以做的实验 |
| --- | --- |
| 估算严重偏低 | 更新统计，再比较行数 |
| 内层执行次数巨大 | 查外层过滤是否及时生效 |
| 第二次突然变快 | 对照缓冲区命中和读取 |

把过滤条件改成只返回 id，再试覆盖索引。观察 Index Only Scan 中的 Heap Fetches，看看可见性检查有没有把读取重新带回堆页。
