from __future__ import annotations
import json
from dataclasses import dataclass, field, asdict
from enum import Enum
from typing import List, Optional, Dict, Any


class QuestionType(str, Enum):
    BOX = "box"              # Standard framed rectangular answer box (ITU template)
    LINES = "lines"          # Ruled horizontal notebook lines
    DOTTED = "dotted"        # Dotted lines
    GRID = "grid"            # Graph/coordinate grid
    MCQ = "mcq"              # Multiple Choice Questions
    TF = "tf"                # True / False statements
    MULTIPART = "multipart"  # Sub-questions (a, b, c...)
    CODE = "code"            # Code snippet with line numbers & answer area
    ESSAY = "essay"          # Extended answer


@dataclass
class MCQChoice:
    text: str
    is_correct: bool = False


@dataclass
class TFStatement:
    statement: str
    is_correct: bool = True


@dataclass
class SubQuestion:
    label: str               # "a", "b", "c", etc.
    points: int
    prompt: str
    box_height_cm: float = 4.0
    solution: str = ""


@dataclass
class Question:
    id: str
    type: QuestionType = QuestionType.BOX
    points: int = 10
    prompt: str = ""
    box_height_cm: float = 7.0
    line_count: int = 6
    choices: List[MCQChoice] = field(default_factory=list)
    choice_columns: int = 1   # 1, 2, or 4 columns
    choice_format: str = "(A)"  # (A), A), A., (a), a), a., (1), 1), 1., (i), i), i., (I), I), I.
    tf_statements: List[TFStatement] = field(default_factory=list)
    subparts: List[SubQuestion] = field(default_factory=list)
    code_snippet: str = ""
    code_language: str = "python"
    solution: str = ""
    image_path: str = ""
    image_url: str = ""
    image_width_cm: float = 6.0
    image_caption: str = ""
    image_position: str = "bottom"  # "bottom", "top", "right", "left"
    page_break_after: bool = False

    @property
    def effective_points(self) -> int:
        if self.type == QuestionType.MULTIPART and self.subparts:
            return sum(s.points for s in self.subparts)
        return self.points

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> Question:
        q_type = QuestionType(data.get("type", "box"))
        choices = [MCQChoice(**c) if isinstance(c, dict) else c for c in data.get("choices", [])]
        tf_stmts = [TFStatement(**t) if isinstance(t, dict) else t for t in data.get("tf_statements", [])]
        subparts = [SubQuestion(**s) if isinstance(s, dict) else s for s in data.get("subparts", [])]
        
        raw_points = int(data.get("points", 10))
        if q_type == QuestionType.MULTIPART and subparts:
            points = sum(s.points for s in subparts)
        else:
            points = raw_points

        return cls(
            id=str(data.get("id", "q1")),
            type=q_type,
            points=points,
            prompt=data.get("prompt", ""),
            box_height_cm=float(data.get("box_height_cm", 7.0)),
            line_count=int(data.get("line_count", 6)),
            choices=choices,
            choice_columns=int(data.get("choice_columns", 1)),
            choice_format=str(data.get("choice_format", "(A)")),
            tf_statements=tf_stmts,
            subparts=subparts,
            code_snippet=data.get("code_snippet", ""),
            code_language=data.get("code_language", "python"),
            solution=data.get("solution", ""),
            image_path=str(data.get("image_path", "")),
            image_url=str(data.get("image_url", "")),
            image_width_cm=float(data.get("image_width_cm", 6.0)),
            image_caption=str(data.get("image_caption", "")),
            image_position=str(data.get("image_position", "bottom")),
            page_break_after=bool(data.get("page_break_after", False))
        )


@dataclass
class ExamMetadata:
    institution: str = "Istanbul Technical University"
    department: str = "Department of AI & Data Engineering"
    course_code: str = "YZV 201E"
    course_name: str = "Data Structures"
    booklet_version: str = "A"
    term: str = "2025-2026 Fall"
    exam_type: str = "Final Exam"
    duration: str = "120 mins."
    instructors: str = "Prof. Dr. Gülşen Eryiğit"
    date: str = ""
    room: str = ""
    instructions: List[str] = field(default_factory=list)
    show_instructions: bool = False
    show_logo: bool = True
    show_booklet_version: bool = True
    logo_path: str = "logo.jpg"
    logo_url: str = ""

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> ExamMetadata:
        return cls(
            institution=data.get("institution", "Istanbul Technical University"),
            department=data.get("department", "Department of AI & Data Engineering"),
            course_code=data.get("course_code", "YZV 201E"),
            course_name=data.get("course_name", "Data Structures"),
            booklet_version=data.get("booklet_version", "A"),
            term=data.get("term", "2025-2026 Fall"),
            exam_type=data.get("exam_type", "Final Exam"),
            duration=data.get("duration", "120 mins."),
            instructors=data.get("instructors", "Prof. Dr. Gülşen Eryiğit"),
            date=data.get("date", ""),
            room=data.get("room", ""),
            instructions=data.get("instructions", []),
            show_instructions=bool(data.get("show_instructions", False)),
            show_logo=bool(data.get("show_logo", True)),
            show_booklet_version=bool(data.get("show_booklet_version", True)),
            logo_path=data.get("logo_path", "logo.jpg"),
            logo_url=data.get("logo_url", "")
        )


@dataclass
class Exam:
    metadata: ExamMetadata = field(default_factory=ExamMetadata)
    questions: List[Question] = field(default_factory=list)
    show_solutions: bool = False

    @property
    def total_points(self) -> int:
        return sum(q.effective_points for q in self.questions)

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> Exam:
        metadata = ExamMetadata.from_dict(data.get("metadata", {}))
        questions = [Question.from_dict(q) for q in data.get("questions", [])]
        show_solutions = bool(data.get("show_solutions", False))
        return cls(metadata=metadata, questions=questions, show_solutions=show_solutions)

    def to_json(self, indent: int = 2) -> str:
        return json.dumps(self.to_dict(), indent=indent, ensure_ascii=False)

    @classmethod
    def from_json(cls, json_str: str) -> Exam:
        data = json.loads(json_str)
        return cls.from_dict(data)
