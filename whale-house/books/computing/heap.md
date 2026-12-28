---
title: 算法现场 · 一百万条记录里找前十
titleEn: Streaming top K
author: 鲸居实验室
kind: essay
tags: 算法, 数据结构, 优先队列, Python
summary: 一百万条请求只许看一遍，内存只够记十条。怎样留下最慢的十次？
url: https://docs.python.org/zh-cn/3/library/heapq.html
provider: web
---

## 从第十一条开始看

桌上只有十个位置，想保留最慢的十次请求。新记录进门时，最有用的信息是十个位置中最快的那一次。如果新请求比它还快，就让它过去。否则替换掉门槛，再从剩下的记录里找出新的门槛。最小堆恰好把门槛放在下标 0。

## 为什么丢掉的记录不会翻身

设已经看了 n 条，堆里是其中最大的 k 条。第 n+1 条若不超过堆顶，前面至少有 k 条不小于它。若超过，原堆顶被挤到第 k+1 名。两种情况下，新堆都保留着当前的前 k 名。这个归纳证明依赖分数在进入系统后不再变化。

~~~python
from heapq import heappush, heapreplace

def slowest(times, k):
    if k <= 0:
        return []
    heap = []
    for i, ms in enumerate(times):
        row = (ms, -i)  # 同分时保留先来的
        if len(heap) < k:
            heappush(heap, row)
        elif row > heap[0]:
            heapreplace(heap, row)
    return [(ms, -i) for ms, i in sorted(heap, reverse=True)]

assert slowest([8, 2, 8, 10], 2) == [(10, 3), (8, 0)]
~~~

## 成本藏在哪里

每条记录比较一次，替换最多沿树高下沉，维护成本上界 O(n log k)，另需 O(k log k) 输出有序结果。堆数组只保证父子顺序，直接打印不会得到排行榜。

| 需求 | 选择 | 需要额外处理 |
| --- | --- | --- |
| 只看最大值 | 一个变量 | 同分规则 |
| 未知长度的流 | 固定大小堆 | 结束时排序 |
| 最近一小时 | 带时间索引的有序集合 | 过期和补位 |

滑动窗口里，旧冠军过期会让曾被丢掉的选手重新入榜。用这个反例检查自己的需求，再决定能不能只留十条。
