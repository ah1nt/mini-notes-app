from __future__ import annotations

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from mini_notes_executa.summary_engine import summarize_notes


class SummaryEngineTests(unittest.TestCase):
    def test_empty_notes(self) -> None:
        result = summarize_notes([])
        self.assertEqual(result["count"], 0)
        self.assertEqual(result["categories"], [])

    def test_categorizes_notes(self) -> None:
        result = summarize_notes(
            [
                {"content": "修复登录 bug"},
                {"content": "跟设计沟通 workshop 提纲"},
            ]
        )
        self.assertEqual(result["count"], 2)
        self.assertIn("开发", result["categories"])
        self.assertIn("协作", result["categories"])
        self.assertIn("内容", result["categories"])


if __name__ == "__main__":
    unittest.main()
