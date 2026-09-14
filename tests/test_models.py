import unittest
from exam_latex.models import Exam, ExamMetadata, Question, QuestionType, MCQChoice


class TestModels(unittest.TestCase):
    def test_exam_creation_and_total_points(self):
        exam = Exam(
            metadata=ExamMetadata(
                institution="Istanbul Technical University",
                course_code="YZV 201E",
                course_name="Data Structures"
            ),
            questions=[
                Question(id="q1", type=QuestionType.BOX, points=10, prompt="Explain MLMs vs CLMs"),
                Question(id="q2", type=QuestionType.BOX, points=20, prompt="AVL Trees"),
                Question(id="q3", type=QuestionType.BOX, points=30, prompt="Dijkstra"),
                Question(id="q4", type=QuestionType.BOX, points=40, prompt="Hashing"),
            ]
        )
        self.assertEqual(exam.total_points, 100)
        self.assertEqual(len(exam.questions), 4)
        self.assertEqual(exam.metadata.booklet_version, "A")

    def test_json_serialization(self):
        exam = Exam(
            metadata=ExamMetadata(course_code="BLG 101E"),
            questions=[Question(id="q1", points=50, prompt="Test Question")]
        )
        json_str = exam.to_json()
        restored = Exam.from_json(json_str)
        self.assertEqual(restored.metadata.course_code, "BLG 101E")
        self.assertEqual(restored.total_points, 50)


if __name__ == "__main__":
    unittest.main()
