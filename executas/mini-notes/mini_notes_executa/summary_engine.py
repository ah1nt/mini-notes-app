from __future__ import annotations

from typing import Iterable


CATEGORY_RULES = (
    ("开发", ("bug", "修复", "开发", "登录", "接口", "代码", "测试")),
    ("协作", ("客户", "沟通", "设计", "需求", "会议", "follow", "对齐")),
    ("内容", ("workshop", "提纲", "文档", "分享", "内容", "方案")),
)


def _pick_categories(notes: Iterable[dict]) -> list[str]:
    matched: list[str] = []

    for note in notes:
        text = str(note.get("content", "")).lower()
        for category, keywords in CATEGORY_RULES:
            if category in matched:
                continue
            if any(keyword.lower() in text for keyword in keywords):
                matched.append(category)

    return matched or ["待办整理"]


def summarize_notes(notes: list[dict]) -> dict:
    if not notes:
        return {
            "summary": "当前还没有笔记，先记录一条待处理事项再生成总结。",
            "count": 0,
            "categories": [],
        }

    categories = _pick_categories(notes)
    preview = "、".join(str(note.get("content", "")).strip() for note in notes[:3] if note.get("content"))

    return {
        "summary": f"当前共有 {len(notes)} 条待处理事项，主要集中在{'、'.join(categories)}。重点包括：{preview}。",
        "count": len(notes),
        "categories": categories,
    }
