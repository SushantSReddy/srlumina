import unittest
from pathlib import Path


class PyqChapterAccessTests(unittest.TestCase):
    def test_chapters_require_a_verified_question(self):
        migration = (Path(__file__).parents[1] / "drizzle/migrations/0006_restrict_pyq_chapters_to_verified_content.sql").read_text()
        normalized = " ".join(migration.split())

        self.assertIn("q.chapter_id = pyq_chapters.id", normalized)
        self.assertIn("q.verified = true", normalized)
        self.assertNotIn("USING (true)", normalized)


if __name__ == "__main__":
    unittest.main()