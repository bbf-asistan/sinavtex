import unittest
from exam_latex.models import Exam, ExamMetadata, Question, QuestionType, MCQChoice
from exam_latex.generator import LatexGenerator
from exam_latex.randomizer import ExamRandomizer


class TestGenerator(unittest.TestCase):
    def setUp(self):
        self.exam = Exam(
            metadata=ExamMetadata(
                institution="Istanbul Technical University",
                department="Department of AI & Data Engineering",
                course_code="YZV 201E",
                course_name="Data Structures",
                booklet_version="A",
                term="2025-2026 Fall",
                exam_type="Final Exam",
                duration="120 mins.",
                instructors="Prof. Dr. Gülşen Eryiğit"
            ),
            questions=[
                Question(id="q1", type=QuestionType.BOX, points=10, prompt="Briefly explain MLMs vs CLMs", box_height_cm=8.0),
                Question(id="q2", type=QuestionType.BOX, points=20, prompt="AVL Tree insertions"),
                Question(id="q3", type=QuestionType.BOX, points=30, prompt="Dijkstra Min-Heap"),
                Question(id="q4", type=QuestionType.BOX, points=40, prompt="Double Hashing")
            ]
        )

    def test_latex_generation(self):
        gen = LatexGenerator(self.exam)
        latex = gen.generate()

        self.assertIn(r"\documentclass[11pt,a4paper]{article}", latex)
        self.assertIn("Istanbul Technical University", latex)
        self.assertIn("YZV 201E Data Structures", latex)
        self.assertIn("Prof. Dr. Gülşen Eryiğit", latex)
        self.assertIn(r"\textbf{Question 1. (10 pts.)}", latex)
        self.assertIn(r"\textbf{Question 4. (40 pts.)}", latex)
        self.assertIn(r"\begin{tcolorbox}[height=8.0cm]", latex)
        self.assertIn("/ 100", latex)
        # Default is hidden instructions
        self.assertNotIn(r"\textbf{Instructions:}", latex)

    def test_instructions_box_toggle(self):
        self.exam.metadata.instructions = ["Rule 1: No phones.", "Rule 2: Write in box."]
        self.exam.metadata.show_instructions = False
        latex_hidden = LatexGenerator(self.exam).generate()
        self.assertNotIn(r"\textbf{Instructions:}", latex_hidden)

        self.exam.metadata.show_instructions = True
        latex_shown = LatexGenerator(self.exam).generate()
        self.assertIn(r"\textbf{Instructions:}", latex_shown)
        self.assertIn(r"\item Rule 1: No phones.", latex_shown)
        self.assertIn(r"\item Rule 2: Write in box.", latex_shown)

    def test_randomizer(self):
        pairs = ExamRandomizer.generate_versions(self.exam, version_names=["A", "B"])
        self.assertEqual(len(pairs), 2)
        stu_a, sol_a = pairs[0]
        stu_b, sol_b = pairs[1]
        self.assertEqual(stu_a.metadata.booklet_version, "A")
        self.assertEqual(stu_b.metadata.booklet_version, "B")
        self.assertFalse(stu_a.show_solutions)
        self.assertTrue(sol_a.show_solutions)

    def test_mcq_choice_formatting(self):
        # Test custom choice formatting styles: A), A., (a), a), a., (i), i), i., 1.
        styles = [
            ("(A)", ["(A) Alpha", "(B) Beta"]),
            ("A)", ["A) Alpha", "B) Beta"]),
            ("A.", ["A. Alpha", "B. Beta"]),
            ("(a)", ["(a) Alpha", "(b) Beta"]),
            ("a)", ["a) Alpha", "b) Beta"]),
            ("a.", ["a. Alpha", "b. Beta"]),
            ("(i)", ["(i) Alpha", "(ii) Beta"]),
            ("i)", ["i) Alpha", "ii) Beta"]),
            ("i.", ["i. Alpha", "ii. Beta"]),
            ("(I)", ["(I) Alpha", "(II) Beta"]),
            ("I)", ["I) Alpha", "II) Beta"]),
            ("I.", ["I. Alpha", "II. Beta"]),
            ("(1)", ["(1) Alpha", "(2) Beta"]),
            ("1)", ["1) Alpha", "2) Beta"]),
            ("1.", ["1. Alpha", "2. Beta"]),
            ("[ ]", [r"{\textbf{[\quad]}} Alpha", r"{\textbf{[\quad]}} Beta"]),
        ]
        for style, expected_labels in styles:
            exam = Exam(
                questions=[
                    Question(
                        id="mcq_test",
                        type=QuestionType.MCQ,
                        prompt="Test Question",
                        choice_format=style,
                        choices=[MCQChoice(text="Alpha", is_correct=False), MCQChoice(text="Beta", is_correct=True)]
                    )
                ]
            )
            latex = LatexGenerator(exam).generate()
            for exp in expected_labels:
                self.assertIn(exp, latex)

    def test_logo_toggle_and_custom_path(self):
        # Test default logo inclusion
        latex_default = LatexGenerator(self.exam).generate()
        self.assertIn(r"\IfFileExists{logo.jpg}", latex_default)

        # Test custom logo path
        self.exam.metadata.logo_path = "custom_university_logo.png"
        latex_custom = LatexGenerator(self.exam).generate()
        self.assertIn(r"\IfFileExists{custom_university_logo.png}", latex_custom)
        self.assertIn(r"\includegraphics[width=1.9cm,height=2.0cm,keepaspectratio]{custom_university_logo.png}", latex_custom)

        # Test hidden logo
        self.exam.metadata.show_logo = False
        latex_hidden = LatexGenerator(self.exam).generate()
        self.assertNotIn(r"\IfFileExists{", latex_hidden)
        self.assertNotIn(r"\includegraphics", latex_hidden)
        self.assertIn(r"\begin{tabular}{|p{\dimexpr\textwidth-1.2cm-4\tabcolsep-3\arrayrulewidth}|c|}", latex_hidden)
        self.assertIn(r"\multicolumn{2}{|p{\dimexpr\textwidth-2\tabcolsep-2\arrayrulewidth}|}", latex_hidden)

    def test_booklet_version_toggle(self):
        # Case 1: Logo True, Booklet True (3 cols)
        self.exam.metadata.show_logo = True
        self.exam.metadata.show_booklet_version = True
        tex1 = LatexGenerator(self.exam).generate()
        self.assertIn(r"\begin{tabular}{|c|p{\dimexpr\textwidth-3.4cm-6\tabcolsep-4\arrayrulewidth}|c|}", tex1)
        self.assertIn(r"\multicolumn{3}{|p{\dimexpr\textwidth-2\tabcolsep-2\arrayrulewidth}|}", tex1)
        self.assertIn(r"\fbox{\Large\textbf{\ A\ }}", tex1)

        # Case 2: Logo False, Booklet True (2 cols)
        self.exam.metadata.show_logo = False
        self.exam.metadata.show_booklet_version = True
        tex2 = LatexGenerator(self.exam).generate()
        self.assertIn(r"\begin{tabular}{|p{\dimexpr\textwidth-1.2cm-4\tabcolsep-3\arrayrulewidth}|c|}", tex2)
        self.assertIn(r"\multicolumn{2}{|p{\dimexpr\textwidth-2\tabcolsep-2\arrayrulewidth}|}", tex2)
        self.assertIn(r"\fbox{\Large\textbf{\ A\ }}", tex2)

        # Case 3: Logo True, Booklet False (2 cols)
        self.exam.metadata.show_logo = True
        self.exam.metadata.show_booklet_version = False
        tex3 = LatexGenerator(self.exam).generate()
        self.assertIn(r"\begin{tabular}{|c|p{\dimexpr\textwidth-2.2cm-4\tabcolsep-3\arrayrulewidth}|}", tex3)
        self.assertIn(r"\multicolumn{2}{|p{\dimexpr\textwidth-2\tabcolsep-2\arrayrulewidth}|}", tex3)
        self.assertNotIn(r"\fbox{\Large\textbf{\ A\ }}", tex3)

        # Case 4: Logo False, Booklet False (1 col)
        self.exam.metadata.show_logo = False
        self.exam.metadata.show_booklet_version = False
        tex4 = LatexGenerator(self.exam).generate()
        self.assertIn(r"\begin{tabular}{|p{\dimexpr\textwidth-2\tabcolsep-2\arrayrulewidth}|}", tex4)
        self.assertIn(r"\multicolumn{1}{|p{\dimexpr\textwidth-2\tabcolsep-2\arrayrulewidth}|}", tex4)
        self.assertNotIn(r"\fbox{\Large\textbf{\ A\ }}", tex4)

    def test_multipart_points_summation(self):
        from exam_latex.models import SubQuestion
        sub_a = SubQuestion(label="a", points=7, prompt="Compute eigenvalues.")
        sub_b = SubQuestion(label="b", points=8, prompt="Compute eigenvectors.")
        q_multi = Question(
            id="q_multi",
            type=QuestionType.MULTIPART,
            points=0,  # Should be computed as 7 + 8 = 15
            prompt="Given matrix A:",
            subparts=[sub_a, sub_b]
        )
        exam = Exam(questions=[q_multi])
        self.assertEqual(q_multi.effective_points, 15)
        self.assertEqual(exam.total_points, 15)

        latex = LatexGenerator(exam).generate()
        self.assertIn(r"\textbf{Question 1. (15 pts.)}", latex)
        self.assertIn(r"\textbf{(a)} \textbf{(7 pts.)}", latex)
        self.assertIn(r"\textbf{(b)} \textbf{(8 pts.)}", latex)
        self.assertIn(r"/ 15 & \hfill / 15", latex)

        # Update subpart points dynamically
        sub_a.points = 12
        self.assertEqual(q_multi.effective_points, 20)
        self.assertEqual(exam.total_points, 20)
        latex_updated = LatexGenerator(exam).generate()
        self.assertIn(r"\textbf{Question 1. (20 pts.)}", latex_updated)
        self.assertIn(r"/ 20 & \hfill / 20", latex_updated)

    def test_question_image_rendering(self):
        # 1. Default / Bottom position
        q_bottom = Question(
            id="q_img_bottom",
            type=QuestionType.BOX,
            points=20,
            prompt="Analyze the decision tree below.",
            image_path="decision_tree.png",
            image_width_cm=8.5,
            image_caption="Figure 1: Decision Tree for Classification",
            image_position="bottom",
            box_height_cm=6.0
        )
        exam_bottom = Exam(questions=[q_bottom])
        latex_bottom = LatexGenerator(exam_bottom).generate()
        self.assertIn(r"\IfFileExists{decision_tree.png}", latex_bottom)
        self.assertIn(r"\includegraphics[width=8.5cm,keepaspectratio]{decision_tree.png}", latex_bottom)
        self.assertIn(r"\textit{Figure 1: Decision Tree for Classification}", latex_bottom)
        self.assertIn(r"\begin{center}", latex_bottom)
        self.assertIn(r"\textbf{Question 1. (20 pts.)} Analyze the decision tree below.", latex_bottom)

        # 2. Top position
        q_top = Question(
            id="q_img_top",
            type=QuestionType.BOX,
            points=15,
            prompt="Which node has maximum entropy?",
            image_path="entropy_tree.png",
            image_width_cm=7.0,
            image_position="top"
        )
        latex_top = LatexGenerator(Exam(questions=[q_top])).generate()
        self.assertIn(r"\textbf{Question 1. (15 pts.)}", latex_top)
        self.assertIn(r"\includegraphics[width=7.0cm,keepaspectratio]{entropy_tree.png}", latex_top)
        # In top position, header comes first, then center image, then prompt
        header_pos = latex_top.find(r"\textbf{Question 1. (15 pts.)}")
        img_pos = latex_top.find(r"entropy_tree.png")
        prompt_pos = latex_top.find("Which node has maximum entropy?")
        self.assertTrue(header_pos < img_pos < prompt_pos)

        # 3. Right position (minipage side-by-side: prompt left, image right)
        q_right = Question(
            id="q_img_right",
            type=QuestionType.BOX,
            points=25,
            prompt="Consider the finite state machine:",
            image_path="fsm.png",
            image_width_cm=5.0,
            image_position="right"
        )
        latex_right = LatexGenerator(Exam(questions=[q_right])).generate()
        self.assertIn(r"\begin{minipage}[t]{\dimexpr\textwidth-5.0cm-12pt\relax}", latex_right)
        self.assertIn(r"\begin{minipage}[t]{5.0cm}", latex_right)
        self.assertIn(r"\textbf{Question 1. (25 pts.)} Consider the finite state machine:", latex_right)
        self.assertIn(r"\includegraphics[width=5.0cm,keepaspectratio]{fsm.png}", latex_right)

        # 4. Left position (minipage side-by-side: image left, prompt right)
        q_left = Question(
            id="q_img_left",
            type=QuestionType.BOX,
            points=25,
            prompt="Consider the circuit diagram:",
            image_path="circuit.png",
            image_width_cm=6.0,
            image_position="left"
        )
        latex_left = LatexGenerator(Exam(questions=[q_left])).generate()
        self.assertIn(r"\begin{minipage}[t]{6.0cm}", latex_left)
        self.assertIn(r"\begin{minipage}[t]{\dimexpr\textwidth-6.0cm-12pt\relax}", latex_left)
        self.assertIn(r"\textbf{Question 1. (25 pts.)} Consider the circuit diagram:", latex_left)
        self.assertIn(r"\includegraphics[width=6.0cm,keepaspectratio]{circuit.png}", latex_left)

    def test_code_question_box_height(self):
        q_code = Question(
            id="q_code",
            type=QuestionType.CODE,
            points=15,
            prompt="What is the output of the following Python snippet?",
            code_snippet="def foo(x):\n    return x * 2\nprint(foo(5))",
            code_language="python",
            box_height_cm=5.5,
            solution="Output is 10"
        )
        exam = Exam(questions=[q_code])
        # Student version
        latex_stu = LatexGenerator(exam).generate()
        self.assertIn(r"\begin{lstlisting}[language=python]", latex_stu)
        self.assertIn(r"def foo(x):", latex_stu)
        self.assertIn(r"\begin{tcolorbox}[height=5.5cm]", latex_stu)
        self.assertNotIn("Output is 10", latex_stu)

        # Solution version
        exam.show_solutions = True
        latex_sol = LatexGenerator(exam).generate()
        self.assertIn(r"\begin{tcolorbox}[height=5.5cm]", latex_sol)
        self.assertIn("Output is 10", latex_sol)


if __name__ == "__main__":
    unittest.main()
