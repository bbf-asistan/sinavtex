"""
LaTeX Generator Module for ITU Exam Template
Produces 100% valid, compilable LaTeX documents matching the official ITU exam style.
"""

from typing import Optional, List
from .models import Exam, Question, QuestionType, SubQuestion


def format_choice_label(idx: int, fmt: str = "(A)") -> str:
    upper_char = chr(65 + idx) if idx < 26 else str(idx + 1)
    lower_char = chr(97 + idx) if idx < 26 else str(idx + 1)
    num = str(idx + 1)
    romans_lower = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x", "xi", "xii", "xiii", "xiv", "xv"]
    romans_upper = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV"]
    r_low = romans_lower[idx] if idx < len(romans_lower) else num
    r_up = romans_upper[idx] if idx < len(romans_upper) else num

    if fmt == "(A)":
        return f"({upper_char})"
    elif fmt == "A)":
        return f"{upper_char})"
    elif fmt == "A.":
        return f"{upper_char}."
    elif fmt == "(a)":
        return f"({lower_char})"
    elif fmt == "a)":
        return f"{lower_char})"
    elif fmt == "a.":
        return f"{lower_char}."
    elif fmt == "(1)":
        return f"({num})"
    elif fmt == "1)":
        return f"{num})"
    elif fmt == "1.":
        return f"{num}."
    elif fmt == "(i)":
        return f"({r_low})"
    elif fmt == "i)":
        return f"{r_low})"
    elif fmt == "i.":
        return f"{r_low}."
    elif fmt == "(I)":
        return f"({r_up})"
    elif fmt == "I)":
        return f"{r_up})"
    elif fmt == "I.":
        return f"{r_up}."
    elif fmt in ("[ ]", "box"):
        return "[ ]"
    return f"({upper_char})"


class LatexGenerator:
    """Generates compilable LaTeX code from an Exam model."""

    def __init__(self, exam: Exam):
        self.exam = exam

    def generate(self) -> str:
        sections = [
            self._generate_preamble(),
            self._generate_document_start(),
            self._generate_page1_header(),
            self._generate_questions(),
            self._generate_document_end()
        ]
        return "\n".join(sections)

    def _generate_preamble(self) -> str:
        meta = self.exam.metadata
        footer_parts = []
        course_str = " ".join(filter(None, [meta.course_code, meta.course_name]))
        if course_str:
            footer_parts.append(course_str)
        if meta.term:
            footer_parts.append(meta.term)
        if meta.exam_type:
            footer_parts.append(meta.exam_type)
        footer_left = " / ".join(footer_parts)

        inst_dept = " --- ".join(filter(None, [meta.institution, meta.department]))
        
        preamble = (
            r"\documentclass[11pt,a4paper]{article}" + "\n\n"
            r"% --- Packages ---" + "\n"
            r"\usepackage[utf8]{inputenc}" + "\n"
            r"\usepackage[T1]{fontenc}" + "\n"
            r"\usepackage[a4paper, top=2.0cm, bottom=2.2cm, left=1.8cm, right=1.8cm, headheight=28pt, headsep=14pt]{geometry}" + "\n"
            r"\usepackage{amsmath,amssymb,amsfonts}" + "\n"
            r"\usepackage{graphicx}" + "\n"
            r"\usepackage{tabularx}" + "\n"
            r"\usepackage{array}" + "\n"
            r"\usepackage{fancyhdr}" + "\n"
            r"\usepackage{lastpage}" + "\n"
            r"\usepackage{enumitem}" + "\n"
            r"\usepackage{tcolorbox}" + "\n"
            r"\usepackage{xcolor}" + "\n"
            r"\usepackage{listings}" + "\n"
            r"\usepackage{calc}" + "\n"
            r"\usepackage{tikz}" + "\n\n"
            r"% --- Color Definitions ---" + "\n"
            r"\definecolor{itumuted}{HTML}{C9C9C9}" + "\n"
            r"\definecolor{solutionblue}{RGB}{0, 51, 153}" + "\n"
            r"\definecolor{codebg}{RGB}{248, 249, 250}" + "\n"
            r"\definecolor{codeborder}{RGB}{220, 224, 230}" + "\n\n"
            r"% --- Code Listing Setup ---" + "\n"
            r"\lstset{" + "\n"
            r"    basicstyle=\ttfamily\small," + "\n"
            r"    backgroundcolor=\color{codebg}," + "\n"
            r"    frame=single," + "\n"
            r"    rulecolor=\color{codeborder}," + "\n"
            r"    breaklines=true," + "\n"
            r"    numbers=left," + "\n"
            r"    numberstyle=\tiny\color{itumuted}," + "\n"
            r"    tabsize=4," + "\n"
            r"    showstringspaces=false," + "\n"
            r"    keywordstyle=\bfseries\color{blue!80!black}," + "\n"
            r"    commentstyle=\itshape\color{green!50!black}," + "\n"
            r"    stringstyle=\color{red!70!black}" + "\n"
            r"}" + "\n\n"
            r"% --- Page Header & Footer Setup ---" + "\n"
            r"\pagestyle{fancy}" + "\n"
            r"\fancyhf{}" + "\n"
            r"\renewcommand{\headrulewidth}{0pt}" + "\n"
            r"\renewcommand{\footrulewidth}{0pt}" + "\n\n"
            r"% Subsequent pages header (Page 2+)" + "\n"
            r"\fancyhead[C]{%" + "\n"
            r"  \ifnum\value{page}>1" + "\n"
            r"    \vspace{-4pt}" + "\n"
            r"    \noindent\makebox[\textwidth][l]{{\small\color{itumuted} " + inst_dept + r"}}\\[3pt]" + "\n"
            r"    \noindent\begin{tabular}{|p{0.36\textwidth}|p{0.24\textwidth}|p{0.28\textwidth}|}" + "\n"
            r"    \hline" + "\n"
            r"    \textbf{Name:} & \textbf{ID:} & \textbf{Signature:} \\ \hline" + "\n"
            r"    \end{tabular}" + "\n"
            r"  \fi" + "\n"
            r"}" + "\n\n"
            r"% Footer on all pages" + "\n"
            r"\fancyfoot[L]{{\small\color{itumuted} " + footer_left + r"}}" + "\n"
            r"\fancyfoot[R]{{\small\color{itumuted} \thepage/\pageref{LastPage}}}" + "\n\n"
            r"% Tight list formatting" + "\n"
            r"\setlist{nosep}" + "\n\n"
            r"% --- Border & Rule Thickness (1/4 nk = 0.25pt) ---" + "\n"
            r"\setlength{\arrayrulewidth}{0.25pt}" + "\n"
            r"\setlength{\fboxrule}{0.25pt}" + "\n\n"
            r"% Answer Box Styling" + "\n"
            r"\tcbset{" + "\n"
            r"    sharp corners," + "\n"
            r"    colback=white," + "\n"
            r"    colframe=black," + "\n"
            r"    boxrule=0.25pt," + "\n"
            r"    left=6pt," + "\n"
            r"    right=6pt," + "\n"
            r"    top=6pt," + "\n"
            r"    bottom=6pt" + "\n"
            r"}" + "\n"
        )
        return preamble

    def _generate_document_start(self) -> str:
        return r"\begin{document}" + "\n"

    def _generate_document_end(self) -> str:
        return r"\end{document}"

    def _generate_page1_header(self) -> str:
        meta = self.exam.metadata
        questions = self.exam.questions
        total_pts = self.exam.total_points

        # Build dynamic grading table
        q_count = len(questions)
        if q_count > 0:
            header_cells = " & ".join([f"\\textbf{{{i+1}}}" for i in range(q_count)])
            points_cells = " & ".join([f"\\hfill / {q.effective_points}" for q in questions])
            grade_table = (
                r"\begin{tabularx}{\textwidth}{|l|" + f"*{{{q_count + 1}}}{{>{{\\centering\\arraybackslash}}X|}}" + r"}" + "\n"
                r"\hline" + "\n"
                + f"\\textbf{{Question}} & {header_cells} & \\textbf{{Total}} \\\\ \\hline\n"
                + f"\\textbf{{Point}} & {points_cells} & \\hfill / {total_pts} \\\\ \\hline\n"
                r"\end{tabularx}"
            )
        else:
            grade_table = (
                r"\begin{tabularx}{\textwidth}{|l|*{{2}}{{>{{\centering\arraybackslash}}X|}}}" + "\n"
                r"\hline" + "\n"
                r"\textbf{Question} & \textbf{1} & \textbf{Total} \\ \hline" + "\n"
                r"\textbf{Point} & \hfill / 100 & \hfill / 100 \\ \hline" + "\n"
                r"\end{tabularx}"
            )

        # Optional Instructions Box
        instructions_tex = ""
        if meta.show_instructions and meta.instructions:
            items = "\n".join([f"  \\item {inst.strip()}" for inst in meta.instructions if inst.strip()])
            if items:
                instructions_tex = (
                    r"\vspace{6pt}" + "\n"
                    r"\noindent" + "\n"
                    r"\begin{tcolorbox}[boxrule=0.25pt, sharp corners, colback=white, colframe=black, top=4pt, bottom=4pt, left=6pt, right=6pt]" + "\n"
                    r"\textbf{Instructions:}" + "\n"
                    r"\begin{itemize}[leftmargin=14pt, itemsep=1pt, topsep=2pt]" + "\n"
                    + items + "\n"
                    r"\end{itemize}" + "\n"
                    r"\end{tcolorbox}" + "\n"
                )

        inst_dept = " --- ".join(filter(None, [meta.institution, meta.department]))
        course_str = " ".join(filter(None, [meta.course_code, meta.course_name]))
        booklet_ver = meta.booklet_version or ""
        term = meta.term or ""
        exam_type = meta.exam_type or ""
        duration = meta.duration or ""
        date = meta.date or ""
        instructors = meta.instructors or ""

        logo_path = meta.logo_path or "logo.jpg"
        logo_box = (
            r"\begin{minipage}[c][2.2cm][c]{2.2cm}" + "\n"
            r"\vfill" + "\n"
            r"\centering" + "\n"
            r"\IfFileExists{" + logo_path + r"}{%" + "\n"
            r"  \includegraphics[width=1.9cm,height=2.0cm,keepaspectratio]{" + logo_path + r"}%" + "\n"
            r"}{%" + "\n"
            r"  \begin{tikzpicture}[scale=0.45]" + "\n"
            r"    \draw[thick] (0,0) circle (1.1);" + "\n"
            r"    \draw[thin] (0,0) circle (0.95);" + "\n"
            r"    \node at (0,0.5) {\fontsize{5}{6}\selectfont \textbf{İSTANBUL}};" + "\n"
            r"    \node at (0,0.15) {\fontsize{5}{6}\selectfont \textbf{TEKNİK ÜNİV.}};" + "\n"
            r"    \node at (0,-0.4) {\fontsize{6}{7}\selectfont \textbf{1773}};" + "\n"
            r"  \end{tikzpicture}%" + "\n"
            r"}" + "\n"
            r"\vfill" + "\n"
            r"\end{minipage}"
        )

        title_box = (
            r"\begin{minipage}[c][2.2cm][c]{\linewidth}" + "\n"
            r"  \vspace{2pt}" + "\n"
            r"  {\textbf{" + inst_dept + r"}} \\[4pt]" + "\n"
            r"  {\textbf{\large " + course_str + r"}}" + "\n"
            r"\end{minipage}"
        )

        booklet_box = (
            r"\begin{minipage}[c][2.2cm][c]{1.2cm}" + "\n"
            r"  \centering" + "\n"
            r"  \fbox{\Large\textbf{\ " + booklet_ver + r"\ }}" + "\n"
            r"\end{minipage}"
        )

        if meta.show_logo and meta.show_booklet_version:
            table_spec = r"\begin{tabular}{|c|p{\dimexpr\textwidth-3.4cm-6\tabcolsep-4\arrayrulewidth}|c|}"
            first_row = logo_box + r" &" + "\n" + title_box + r" &" + "\n" + booklet_box + r" \\ \hline"
            col_count = 3
        elif (not meta.show_logo) and meta.show_booklet_version:
            table_spec = r"\begin{tabular}{|p{\dimexpr\textwidth-1.2cm-4\tabcolsep-3\arrayrulewidth}|c|}"
            first_row = title_box + r" &" + "\n" + booklet_box + r" \\ \hline"
            col_count = 2
        elif meta.show_logo and (not meta.show_booklet_version):
            table_spec = r"\begin{tabular}{|c|p{\dimexpr\textwidth-2.2cm-4\tabcolsep-3\arrayrulewidth}|}"
            first_row = logo_box + r" &" + "\n" + title_box + r" \\ \hline"
            col_count = 2
        else:
            table_spec = r"\begin{tabular}{|p{\dimexpr\textwidth-2\tabcolsep-2\arrayrulewidth}|}"
            first_row = title_box + r" \\ \hline"
            col_count = 1

        header_tex = (
            r"% ================= PAGE 1 HEADER =================" + "\n"
            r"\noindent" + "\n"
            + table_spec + "\n"
            r"\hline" + "\n"
            + first_row + "\n"
            r"\multicolumn{" + str(col_count) + r"}{|p{\dimexpr\textwidth-2\tabcolsep-2\arrayrulewidth}|}{%" + "\n"
            r"  \hfill " + term + r" \hfill \vline \hfill " + exam_type + r" \hfill \vline \hfill " + duration + r" \hfill \vline \hfill " + date + r" \hfill" + "\n"
            r"} \\ \hline" + "\n"
            r"\multicolumn{" + str(col_count) + r"}{|p{\dimexpr\textwidth-2\tabcolsep-2\arrayrulewidth}|}{%" + "\n"
            r"  \textbf{Professor(s):} " + instructors + "\n"
            r"} \\ \hline" + "\n"
            r"\end{tabular}" + "\n\n"
            r"\vspace{6pt}" + "\n\n"
            r"% Student Name / ID / Signature Block" + "\n"
            r"\noindent" + "\n"
            r"\begin{tabular}{|p{0.36\textwidth}|p{0.24\textwidth}|p{0.28\textwidth}|}" + "\n"
            r"\hline" + "\n"
            r"\textbf{Name:} & \textbf{ID:} & \textbf{Signature:} \\ \hline" + "\n"
            r"\end{tabular}" + "\n\n"
            r"\vspace{6pt}" + "\n\n"
            r"% Dynamic Points / Grading Grid" + "\n"
            r"\noindent" + "\n"
            + grade_table + "\n"
            + instructions_tex + "\n"
            r"\vspace{12pt}" + "\n"
        )
        return header_tex

    def _generate_questions(self) -> str:
        out = []
        num_questions = len(self.exam.questions)
        for i, q in enumerate(self.exam.questions):
            q_num = i + 1
            out.append(self._generate_single_question(q, q_num))
            if i < num_questions - 1:
                if q.page_break_after:
                    out.append(r"\newpage")
                else:
                    out.append(r"\vspace{14pt}")
        return "\n".join(out)

    def _generate_single_question(self, q: Question, q_num: int) -> str:
        prompt_tex = q.prompt.strip()
        pts = q.effective_points

        img_src = q.image_path or q.image_url
        img_pos = (q.image_position or "bottom").lower()

        if img_src:
            width_cm = max(1.0, min(18.0, q.image_width_cm or 6.0))
            caption_tex = f"\n  \\\\[2pt]{{\\small\\textit{{{q.image_caption}}}}}" if q.image_caption else ""
            img_filename = q.image_path or f"figure_q{q_num}.png"

            if img_pos == "top":
                image_tex = (
                    r"\begin{center}" + "\n"
                    r"  \IfFileExists{" + img_filename + r"}{%" + "\n"
                    r"    \includegraphics[width=" + f"{width_cm:.1f}" + r"cm,keepaspectratio]{" + img_filename + r"}%" + "\n"
                    r"  }{%" + "\n"
                    r"    \fbox{\parbox[c][2.5cm][c]{" + f"{width_cm:.1f}" + r"cm}{\centering \small\texttt{[Figure: " + img_filename + r"]}}}%" + "\n"
                    r"  }" + caption_tex + "\n"
                    r"\end{center}" + "\n\n"
                )
                if prompt_tex:
                    header = f"\\noindent \\textbf{{Question {q_num}. ({pts} pts.)}}\n\n" + image_tex + f"\\noindent {prompt_tex}\n\n"
                else:
                    header = f"\\noindent \\textbf{{Question {q_num}. ({pts} pts.)}}\n\n" + image_tex
            elif img_pos == "right":
                side_width_cm = min(9.0, max(2.0, width_cm))
                fig_inner = (
                    r"  \IfFileExists{" + img_filename + r"}{%" + "\n"
                    r"    \includegraphics[width=" + f"{side_width_cm:.1f}" + r"cm,keepaspectratio]{" + img_filename + r"}%" + "\n"
                    r"  }{%" + "\n"
                    r"    \fbox{\parbox[c][2.5cm][c]{" + f"{side_width_cm:.1f}" + r"cm}{\centering \small\texttt{[Figure: " + img_filename + r"]}}}%" + "\n"
                    r"  }" + caption_tex
                )
                header = (
                    r"\noindent" + "\n"
                    r"\begin{minipage}[t]{\dimexpr\textwidth-" + f"{side_width_cm:.1f}" + r"cm-12pt\relax}" + "\n"
                    r"  \vspace{0pt}" + "\n"
                    r"  \textbf{Question " + f"{q_num}. ({pts} pts.)" + r"} " + prompt_tex + "\n"
                    r"\end{minipage}\hfill" + "\n"
                    r"\begin{minipage}[t]{" + f"{side_width_cm:.1f}" + r"cm}" + "\n"
                    r"  \vspace{0pt}" + "\n"
                    r"  \centering" + "\n"
                    + fig_inner + "\n"
                    r"\end{minipage}" + "\n\n"
                    r"\vspace{6pt}" + "\n\n"
                )
            elif img_pos == "left":
                side_width_cm = min(9.0, max(2.0, width_cm))
                fig_inner = (
                    r"  \IfFileExists{" + img_filename + r"}{%" + "\n"
                    r"    \includegraphics[width=" + f"{side_width_cm:.1f}" + r"cm,keepaspectratio]{" + img_filename + r"}%" + "\n"
                    r"  }{%" + "\n"
                    r"    \fbox{\parbox[c][2.5cm][c]{" + f"{side_width_cm:.1f}" + r"cm}{\centering \small\texttt{[Figure: " + img_filename + r"]}}}%" + "\n"
                    r"  }" + caption_tex
                )
                header = (
                    r"\noindent" + "\n"
                    r"\begin{minipage}[t]{" + f"{side_width_cm:.1f}" + r"cm}" + "\n"
                    r"  \vspace{0pt}" + "\n"
                    r"  \centering" + "\n"
                    + fig_inner + "\n"
                    r"\end{minipage}\hfill" + "\n"
                    r"\begin{minipage}[t]{\dimexpr\textwidth-" + f"{side_width_cm:.1f}" + r"cm-12pt\relax}" + "\n"
                    r"  \vspace{0pt}" + "\n"
                    r"  \textbf{Question " + f"{q_num}. ({pts} pts.)" + r"} " + prompt_tex + "\n"
                    r"\end{minipage}" + "\n\n"
                    r"\vspace{6pt}" + "\n\n"
                )
            else:
                # bottom (default)
                image_tex = (
                    r"\begin{center}" + "\n"
                    r"  \IfFileExists{" + img_filename + r"}{%" + "\n"
                    r"    \includegraphics[width=" + f"{width_cm:.1f}" + r"cm,keepaspectratio]{" + img_filename + r"}%" + "\n"
                    r"  }{%" + "\n"
                    r"    \fbox{\parbox[c][2.5cm][c]{" + f"{width_cm:.1f}" + r"cm}{\centering \small\texttt{[Figure: " + img_filename + r"]}}}%" + "\n"
                    r"  }" + caption_tex + "\n"
                    r"\end{center}" + "\n\n"
                )
                header = f"\\noindent \\textbf{{Question {q_num}. ({pts} pts.)}} {prompt_tex}\n\n" + image_tex
        else:
            header = f"\\noindent \\textbf{{Question {q_num}. ({pts} pts.)}} {prompt_tex}\n\n"

        if q.type == QuestionType.BOX:
            body = self._render_box_question(q)
        elif q.type == QuestionType.LINES:
            body = self._render_lines_question(q)
        elif q.type == QuestionType.DOTTED:
            body = self._render_dotted_question(q)
        elif q.type == QuestionType.GRID:
            body = self._render_grid_question(q)
        elif q.type == QuestionType.MCQ:
            body = self._render_mcq_question(q)
        elif q.type == QuestionType.TF:
            body = self._render_tf_question(q)
        elif q.type == QuestionType.MULTIPART:
            body = self._render_multipart_question(q)
        elif q.type == QuestionType.CODE:
            body = self._render_code_question(q)
        elif q.type == QuestionType.ESSAY:
            body = self._render_essay_question(q)
        else:
            body = self._render_box_question(q)

        return header + body

    def _render_box_question(self, q: Question) -> str:
        height_cm = max(2.0, q.box_height_cm)
        if self.exam.show_solutions and q.solution:
            content = f"\\textcolor{{solutionblue}}{{\\textbf{{[Solution]}}\\\\{q.solution}}}"
            return (
                f"\\begin{{tcolorbox}}[height={height_cm}cm]\n"
                f"{content}\n"
                f"\\end{{tcolorbox}}"
            )
        else:
            return (
                f"\\begin{{tcolorbox}}[height={height_cm}cm]\n"
                f"\\vspace*{{{height_cm - 0.5}cm}}\n"
                f"\\end{{tcolorbox}}"
            )

    def _render_lines_question(self, q: Question) -> str:
        lines = []
        for _ in range(q.line_count):
            lines.append(r"\noindent\makebox[\linewidth]{\rule{\linewidth}{0.25pt}}\\[0.8cm]")
        rendered_lines = "\n".join(lines)

        if self.exam.show_solutions and q.solution:
            solution_box = f"\\noindent\\textcolor{{solutionblue}}{{\\textbf{{[Solution]}} {q.solution}}}\\\\[4pt]\n"
            return solution_box + rendered_lines
        return rendered_lines

    def _render_dotted_question(self, q: Question) -> str:
        lines = []
        for _ in range(q.line_count):
            lines.append(r"\noindent\makebox[\linewidth]{\dotfill}\\[0.8cm]")
        rendered = "\n".join(lines)
        if self.exam.show_solutions and q.solution:
            return f"\\noindent\\textcolor{{solutionblue}}{{\\textbf{{[Solution]}} {q.solution}}}\\\\[4pt]\n" + rendered
        return rendered

    def _render_grid_question(self, q: Question) -> str:
        height_cm = max(2.0, q.box_height_cm)
        if self.exam.show_solutions and q.solution:
            content = f"\\textcolor{{solutionblue}}{{\\textbf{{[Solution]}}\\\\{q.solution}}}"
            return (
                f"\\begin{{tcolorbox}}[height={height_cm}cm]\n"
                f"{content}\n"
                f"\\end{{tcolorbox}}"
            )
        else:
            return (
                f"\\begin{{tcolorbox}}[height={height_cm}cm]\n"
                r"\begin{tikzpicture}" + "\n"
                f"  \\draw[step=0.5cm,gray!30,very thin] (0,0) grid (\\dimexpr\\linewidth-12pt,{height_cm - 0.6}cm);\n"
                r"\end{tikzpicture}" + "\n"
                r"\end{tcolorbox}"
            )

    def _render_mcq_question(self, q: Question) -> str:
        choices_tex = []
        fmt = getattr(q, "choice_format", "(A)") or "(A)"
        for idx, choice in enumerate(q.choices):
            lbl = format_choice_label(idx, fmt)
            if fmt in ("[ ]", "box"):
                tex_lbl = r"{\textbf{[\quad]}}"
            else:
                tex_lbl = lbl

            if self.exam.show_solutions and choice.is_correct:
                choices_tex.append(f"\\item \\textbf{{\\textcolor{{solutionblue}}{{{tex_lbl} [$\\checkmark$] {choice.text}}}}}")
            else:
                choices_tex.append(f"\\item {tex_lbl} {choice.text}")

        items = "\n".join(choices_tex)
        sol_tex = ""
        if self.exam.show_solutions and q.solution:
            sol_tex = f"\n\\vspace{{4pt}}\n\\noindent\\textcolor{{solutionblue}}{{\\textbf{{[Solution]}} {q.solution}}}"

        return (
            r"\begin{enumerate}[label=, itemsep=4pt]" + "\n"
            + items + "\n"
            r"\end{enumerate}"
            + sol_tex
        )

    def _render_tf_question(self, q: Question) -> str:
        rows = []
        for stmt in q.tf_statements:
            ans_indicator = ""
            if self.exam.show_solutions:
                ans_indicator = r"\textbf{\textcolor{solutionblue}{[" + ("TRUE" if stmt.is_correct else "FALSE") + "]}} "
            rows.append(f"\\textbf{{[\\quad]}} & {ans_indicator}{stmt.statement} \\\\[6pt]")
        table_body = "\n".join(rows)
        sol_tex = ""
        if self.exam.show_solutions and q.solution:
            sol_tex = f"\n\\vspace{{4pt}}\n\\noindent\\textcolor{{solutionblue}}{{\\textbf{{[Solution]}} {q.solution}}}"

        return (
            r"\noindent" + "\n"
            r"\begin{tabularx}{\linewidth}{p{1.0cm}X}" + "\n"
            + table_body + "\n"
            r"\end{tabularx}"
            + sol_tex
        )

    def _render_multipart_question(self, q: Question) -> str:
        sub_parts = []
        for sub in q.subparts:
            sub_h = max(2.0, sub.box_height_cm)
            if self.exam.show_solutions and sub.solution:
                sol_tex = f"\\textcolor{{solutionblue}}{{\\textbf{{[Solution ({sub.label})]}}\\\\{sub.solution}}}"
                box_content = (
                    f"\\begin{{tcolorbox}}[height={sub_h}cm]\n"
                    f"{sol_tex}\n"
                    f"\\end{{tcolorbox}}"
                )
            else:
                box_content = (
                    f"\\begin{{tcolorbox}}[height={sub_h}cm]\n"
                    f"\\vspace*{{{sub_h - 0.5}cm}}\n"
                    f"\\end{{tcolorbox}}"
                )

            sub_tex = f"\\noindent \\textbf{{({sub.label})}} \\textbf{{({sub.points} pts.)}} {sub.prompt}\n{box_content}\n"
            sub_parts.append(sub_tex)
        return "\n\\vspace{6pt}\n".join(sub_parts)

    def _render_code_question(self, q: Question) -> str:
        lang = q.code_language.lower()
        code_block = f"\\begin{{lstlisting}}[language={lang}]\n{q.code_snippet}\n\\end{{lstlisting}}"
        height_cm = max(2.0, q.box_height_cm)
        if self.exam.show_solutions and q.solution:
            box = (
                f"\\begin{{tcolorbox}}[height={height_cm}cm]\n"
                f"\\textcolor{{solutionblue}}{{\\textbf{{[Solution]}}\\\\{q.solution}}}\n"
                f"\\end{{tcolorbox}}"
            )
        else:
            box = (
                f"\\begin{{tcolorbox}}[height={height_cm}cm]\n"
                f"\\vspace*{{{height_cm - 0.5}cm}}\n"
                f"\\end{{tcolorbox}}"
            )
        return f"{code_block}\n\\vspace{{4pt}}\n{box}"

    def _render_essay_question(self, q: Question) -> str:
        height_cm = max(4.0, q.box_height_cm)
        if self.exam.show_solutions and q.solution:
            return (
                f"\\begin{{tcolorbox}}[height={height_cm}cm]\n"
                f"\\textcolor{{solutionblue}}{{\\textbf{{[Grading Rubric \\& Model Answer]}}\\\\{q.solution}}}\n"
                f"\\end{{tcolorbox}}"
            )
        return (
            f"\\begin{{tcolorbox}}[height={height_cm}cm]\n"
            f"\\vspace*{{{height_cm - 0.5}cm}}\n"
            f"\\end{{tcolorbox}}"
        )
