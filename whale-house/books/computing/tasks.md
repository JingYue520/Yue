---
title: 并发现场 · 给一组任务划定寿命
titleEn: Structured concurrency
author: 鲸居实验室
kind: essay
tags: 并发, asyncio, 超时, Python
summary: 打开一个页面同时发出十个请求。用户一秒后关了页面，还有谁在后台白忙？
url: https://docs.python.org/zh-cn/3/library/asyncio-task.html
provider: web
---

## 先画任务之间的关系

一次结账要同时取得价格和库存。两者少一个就无法给出报价，此时它们应当共享失败边界。旁边的推荐商品可以晚到，最好放在另一个任务组。先写清哪些结果必须一起交付，才能决定取消该传播到哪里。

## 用一个实验观察取消

下面的 Python 3.11+ 示例让价格服务先失败。观察库存任务打印清理信息的时刻，它发生在外层处理异常组以前。

~~~python
import asyncio

async def fetch(name, delay):
    try:
        await asyncio.sleep(delay)
        if name == 'price':
            raise ValueError(name)
        return 42
    finally:
        print('release', name)

async def main():
    try:
        async with asyncio.TaskGroup() as group:
            group.create_task(fetch('stock', 1))
            group.create_task(fetch('price', .01))
    except* ValueError as errors:
        print('no quote', len(errors.exceptions))

asyncio.run(main())
~~~

## 为什么还有超时

如果两个服务都不返回，没人会主动引发失败。用 asyncio.timeout 包住整个任务组，把排队、重试和请求时间算进同一份预算。取消会在协程可以暂停的地方交付。一个没有让出执行权的 CPU 循环，足以让计时器迟到。

| 场景 | 选择 |
| --- | --- |
| 两个结果缺一不可 | TaskGroup，共享失败 |
| 允许部分成功 | 在子任务内将预期错误转为有类型的结果 |
| 数据源有百万条 | 有界队列和固定数量消费者 |

试着把库存任务换成已经发出的扣款。取消等待不会撤销远端已经完成的写入，这一步仍然需要业务侧的查询、幂等与补偿。
