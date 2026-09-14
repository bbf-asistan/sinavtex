"""
Exam Randomizer & Multi-Version Generator
Creates randomized versions (e.g. Booklet A, B, C, D) with corresponding answer keys.
"""

import copy
import random
from typing import List, Dict, Tuple
from .models import Exam, Question, QuestionType, MCQChoice


class ExamRandomizer:
    """Generates randomized versions of an exam."""

    @staticmethod
    def generate_versions(
        base_exam: Exam,
        version_names: List[str] = None,
        shuffle_questions: bool = True,
        shuffle_mcq_choices: bool = True,
        seed: int = 42
    ) -> List[Tuple[Exam, Exam]]:
        """
        Generates a list of tuples (student_exam, solution_exam) for each version.
        """
        if version_names is None:
            version_names = ["A", "B"]

        rng = random.Random(seed)
        results = []

        for idx, ver_name in enumerate(version_names):
            exam_copy = copy.deepcopy(base_exam)
            exam_copy.metadata.booklet_version = ver_name

            # Question permutation
            if shuffle_questions and len(exam_copy.questions) > 1:
                # Deterministic shuffle per version
                q_list = list(exam_copy.questions)
                rng.shuffle(q_list)
                exam_copy.questions = q_list

            # MCQ choice permutation
            if shuffle_mcq_choices:
                for q in exam_copy.questions:
                    if q.type == QuestionType.MCQ and len(q.choices) > 1:
                        choices_copy = list(q.choices)
                        rng.shuffle(choices_copy)
                        q.choices = choices_copy

            # Student version
            student_exam = copy.deepcopy(exam_copy)
            student_exam.show_solutions = False

            # Teacher solution version
            teacher_exam = copy.deepcopy(exam_copy)
            teacher_exam.show_solutions = True

            results.append((student_exam, teacher_exam))

        return results
