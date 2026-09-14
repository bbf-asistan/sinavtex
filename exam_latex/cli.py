"""
Command Line Interface for exam_latex
"""

import argparse
import os
import sys
from .models import Exam
from .generator import LatexGenerator
from .randomizer import ExamRandomizer


def cmd_build(args):
    """Build LaTeX file from JSON."""
    if not os.path.exists(args.input_json):
        print(f"Error: File not found {args.input_json}", file=sys.stderr)
        sys.exit(1)

    with open(args.input_json, "r", encoding="utf-8") as f:
        exam = Exam.from_json(f.read())

    if args.solutions:
        exam.show_solutions = True

    gen = LatexGenerator(exam)
    latex_code = gen.generate()

    output_path = args.output or args.input_json.replace(".json", ".tex")
    with open(output_path, "w", encoding="utf-8") as f:
        f.write(latex_code)

    print(f"✓ Generated LaTeX document: {output_path}")


def cmd_randomize(args):
    """Generate multiple randomized booklet versions."""
    if not os.path.exists(args.input_json):
        print(f"Error: File not found {args.input_json}", file=sys.stderr)
        sys.exit(1)

    with open(args.input_json, "r", encoding="utf-8") as f:
        exam = Exam.from_json(f.read())

    versions = [v.strip() for v in args.versions.split(",")]
    out_dir = args.out_dir or "dist"
    os.makedirs(out_dir, exist_ok=True)

    pairs = ExamRandomizer.generate_versions(
        exam,
        version_names=versions,
        shuffle_questions=not args.no_shuffle_q,
        shuffle_mcq_choices=not args.no_shuffle_mcq
    )

    base_name = os.path.splitext(os.path.basename(args.input_json))[0]

    for (student_exam, teacher_exam) in pairs:
        ver = student_exam.metadata.booklet_version
        # Student .tex
        stu_path = os.path.join(out_dir, f"{base_name}_Version_{ver}.tex")
        with open(stu_path, "w", encoding="utf-8") as f:
            f.write(LatexGenerator(student_exam).generate())

        # Solution .tex
        sol_path = os.path.join(out_dir, f"{base_name}_Version_{ver}_Solutions.tex")
        with open(sol_path, "w", encoding="utf-8") as f:
            f.write(LatexGenerator(teacher_exam).generate())

        print(f"✓ Created Version {ver}: {stu_path} & {sol_path}")


def main():
    parser = argparse.ArgumentParser(description="Exam LaTeX Generator CLI")
    subparsers = parser.add_subparsers(dest="command", help="Commands")

    # Build command
    build_parser = subparsers.add_parser("build", help="Compile JSON to LaTeX .tex")
    build_parser.add_argument("input_json", help="Path to exam JSON file")
    build_parser.add_argument("-o", "--output", help="Output .tex file path")
    build_parser.add_argument("-s", "--solutions", action="store_true", help="Generate answer key / solutions")

    # Randomize command
    rand_parser = subparsers.add_parser("randomize", help="Generate randomized booklet versions (A, B...)")
    rand_parser.add_argument("input_json", help="Path to exam JSON file")
    rand_parser.add_argument("-v", "--versions", default="A,B", help="Comma separated versions (default: A,B)")
    rand_parser.add_argument("-d", "--out-dir", default="dist", help="Output directory")
    rand_parser.add_argument("--no-shuffle-q", action="store_true", help="Do not shuffle question order")
    rand_parser.add_argument("--no-shuffle-mcq", action="store_true", help="Do not shuffle MCQ options")

    args = parser.parse_args()
    if args.command == "build":
        cmd_build(args)
    elif args.command == "randomize":
        cmd_randomize(args)
    else:
        parser.print_help()


if __name__ == "__main__":
    main()
