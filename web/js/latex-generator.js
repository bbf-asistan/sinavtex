/**
 * Client-Side LaTeX Generator for ITU Exam Template
 */

function formatChoiceLabel(idx, format = "(A)") {
  const upperChar = String.fromCharCode(65 + idx);
  const lowerChar = String.fromCharCode(97 + idx);
  const num = idx + 1;
  const romansLower = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x", "xi", "xii", "xiii", "xiv", "xv"];
  const romansUpper = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV"];
  const rLow = romansLower[idx] || `${num}`;
  const rUp = romansUpper[idx] || `${num}`;

  switch (format) {
    case "(A)": return `(${upperChar})`;
    case "A)": return `${upperChar})`;
    case "A.": return `${upperChar}.`;
    case "(a)": return `(${lowerChar})`;
    case "a)": return `${lowerChar})`;
    case "a.": return `${lowerChar}.`;
    case "(1)": return `(${num})`;
    case "1)": return `${num})`;
    case "1.": return `${num}.`;
    case "(i)": return `(${rLow})`;
    case "i)": return `${rLow})`;
    case "i.": return `${rLow}.`;
    case "(I)": return `(${rUp})`;
    case "I)": return `${rUp})`;
    case "I.": return `${rUp}.`;
    case "[ ]":
    case "box": return `[ ]`;
    default: return `(${upperChar})`;
  }
}

class ClientLatexGenerator {
  constructor(exam) {
    this.exam = exam;
  }

  getQuestionPoints(q) {
    if (q.type === "multipart" && Array.isArray(q.subparts) && q.subparts.length > 0) {
      return q.subparts.reduce((acc, sub) => acc + (parseInt(sub.points) || 0), 0);
    }
    return parseInt(q.points) || 0;
  }

  /**
   * Preserves single line breaks and blank lines in LaTeX text,
   * while leaving multi-line math blocks ($$...$$, \[...\]) and
   * \begin{...}...\end{...} environments untouched.
   */
  formatLatexText(str) {
    if (!str) return '';
    let normalized = str.replace(/\r\n/g, '\n').trim();
    if (!normalized) return '';

    const placeholders = [];
    const protect = (match) => {
      const idx = placeholders.length;
      placeholders.push(match);
      return `\x00LATEXBLK${idx}\x00`;
    };

    normalized = normalized
      .replace(/\\begin\{([a-zA-Z0-9*]+)\}[\s\S]*?\\end\{\1\}/g, protect)
      .replace(/\$\$[\s\S]*?\$\$/g, protect)
      .replace(/\\\[[\s\S]*?\\\]/g, protect);

    normalized = normalized.replace(/([^\n]*?)(\n+)/g, (full, lineBefore, newlines) => {
      const count = newlines.length;
      if (count >= 2) {
        const blankLines = count - 1;
        return `${lineBefore}\n\n\\vspace{${blankLines}\\baselineskip}\n\\noindent `;
      }
      const trimmedEnd = lineBefore.trimEnd();
      if (/(\\\\|\\newline|\\par)$/.test(trimmedEnd)) {
        return `${lineBefore}\n`;
      }
      return `${lineBefore}\\newline\n`;
    });

    return normalized.replace(/\x00LATEXBLK(\d+)\x00/g, (_, idx) => placeholders[Number(idx)]);
  }

  generate() {
    if (this.exam && Array.isArray(this.exam.questions)) {
      this.exam.questions.forEach(q => {
        if (q.type === "multipart" && Array.isArray(q.subparts) && q.subparts.length > 0) {
          q.points = this.getQuestionPoints(q);
        }
      });
    }

    const sections = [
      this.generatePreamble(),
      "\\begin{document}\n",
      this.generatePage1Header(),
      this.generateQuestions(),
      this.generateOpticalSheet(),
      "\\end{document}"
    ].filter(Boolean);
    return sections.join("\n");
  }

  generatePreamble() {
    const meta = this.exam.metadata || {};
    const showFooter = meta.show_footer !== false;
    const ff = meta.footer_fields || {};
    const footerParts = [];
    const courseStr = [
      ff.course_code !== false ? meta.course_code : '',
      ff.course_name !== false ? meta.course_name : ''
    ].filter(Boolean).join(" ");
    if (courseStr) footerParts.push(courseStr);
    if (ff.term !== false && meta.term) footerParts.push(meta.term);
    if (ff.exam_type !== false && meta.exam_type) footerParts.push(meta.exam_type);
    if (ff.booklet_version === true && meta.booklet_version) footerParts.push(`Booklet ${meta.booklet_version}`);
    if (ff.date === true && meta.date) footerParts.push(meta.date);
    if (ff.instructors === true && meta.instructors) footerParts.push(meta.instructors);
    const footerLeft = footerParts.join(" / ");

    const rawFooterHex = (meta.footer_color || '#C9C9C9').replace('#', '').trim().toUpperCase();
    const footerHex = /^[0-9A-F]{6}$/.test(rawFooterHex) ? rawFooterHex : 'C9C9C9';
    const showPageNum = ff.page_number !== false;

    const footerTex = showFooter
      ? `% Footer on all pages\n\\fancyfoot[L]{{\\small\\color{footercolor} ${footerLeft}}}` +
        (showPageNum ? `\n\\fancyfoot[R]{{\\small\\color{footercolor} \\thepage/\\pageref{LastPage}}}` : '')
      : `% Footer hidden`;

    const instDeptParts = [meta.institution, meta.department].filter(Boolean);
    const instDept = instDeptParts.join(" --- ");

    return `\\documentclass[11pt,a4paper]{article}

% --- Packages ---
\\usepackage[utf8]{inputenc}
\\usepackage[T1]{fontenc}
\\usepackage[a4paper, top=2.0cm, bottom=2.2cm, left=1.8cm, right=1.8cm, headheight=28pt, headsep=14pt]{geometry}
\\usepackage{amsmath,amssymb,amsfonts}
\\usepackage{graphicx}
\\usepackage{tabularx}
\\usepackage{array}
\\usepackage{fancyhdr}
\\usepackage{lastpage}
\\usepackage{enumitem}
\\usepackage{tcolorbox}
\\usepackage{xcolor}
\\usepackage{listings}
\\usepackage{calc}
\\usepackage{tikz}

% --- Color Definitions ---
\\definecolor{itumuted}{HTML}{C9C9C9}
\\definecolor{footercolor}{HTML}{${footerHex}}
\\definecolor{solutionblue}{RGB}{0, 51, 153}
\\definecolor{codebg}{RGB}{248, 249, 250}
\\definecolor{codeborder}{RGB}{220, 224, 230}

% --- Code Listing Setup ---
\\lstset{
    basicstyle=\\ttfamily\\small,
    backgroundcolor=\\color{codebg},
    frame=single,
    rulecolor=\\color{codeborder},
    breaklines=true,
    numbers=left,
    numberstyle=\\tiny\\color{itumuted},
    tabsize=4,
    showstringspaces=false,
    keywordstyle=\\bfseries\\color{blue!80!black},
    commentstyle=\\itshape\\color{green!50!black},
    stringstyle=\\color{red!70!black}
}

% --- Page Header & Footer Setup ---
\\pagestyle{fancy}
\\fancyhf{}
\\renewcommand{\\headrulewidth}{0pt}
\\renewcommand{\\footrulewidth}{0pt}

% Subsequent pages header (Page 2+)
\\fancyhead[C]{%
  \\ifnum\\value{page}>1
    \\vspace{-4pt}
    \\noindent\\makebox[\\textwidth][l]{{\\small\\color{itumuted} ${instDept}}}\\\\[3pt]
    \\noindent\\begin{tabular}{|p{0.36\\textwidth}|p{0.24\\textwidth}|p{0.28\\textwidth}|}
    \\hline
    \\textbf{Name:} & \\textbf{ID:} & \\textbf{Signature:} \\\\ \\hline
    \\end{tabular}
  \\fi
}

${footerTex}

% Tight list formatting
\\setlist{nosep}

% --- Border & Rule Thickness (1/4 nk = 0.25pt) ---
\\setlength{\\arrayrulewidth}{0.25pt}
\\setlength{\\fboxrule}{0.25pt}

% Answer Box Styling
\\tcbset{
    sharp corners,
    colback=white,
    colframe=black,
    boxrule=0.25pt,
    left=6pt,
    right=6pt,
    top=6pt,
    bottom=6pt
}
`;
  }

  generatePage1Header() {
    const meta = this.exam.metadata || {};
    const questions = this.exam.questions || [];
    const totalPts = questions.reduce((acc, q) => acc + this.getQuestionPoints(q), 0);
    const qCount = questions.length;

    let gradeTable = "";
    if (qCount > 0) {
      const headerCells = questions.map((_, i) => `\\textbf{${i + 1}}`).join(" & ");
      const pointsCells = questions.map(q => `\\hfill / ${this.getQuestionPoints(q)}`).join(" & ");
      gradeTable = `\\begin{tabularx}{\\textwidth}{|l|*{${qCount + 1}}{>{\\centering\\arraybackslash}X|}}
\\hline
\\textbf{Question} & ${headerCells} & \\textbf{Total} \\\\ \\hline
\\textbf{Point} & ${pointsCells} & \\hfill / ${totalPts} \\\\ \\hline
\\end{tabularx}`;
    } else {
      gradeTable = `\\begin{tabularx}{\\textwidth}{|l|*{2}{>{\\centering\\arraybackslash}X|}}
\\hline
\\textbf{Question} & \\textbf{1} & \\textbf{Total} \\\\ \\hline
\\textbf{Point} & \\hfill / 100 & \\hfill / 100 \\\\ \\hline
\\end{tabularx}`;
    }

    const instDeptParts = [meta.institution, meta.department].filter(Boolean);
    const instDept = instDeptParts.join(" --- ");
    const courseCodeName = [meta.course_code, meta.course_name].filter(Boolean).join(" ");
    const bookletVer = meta.booklet_version || '';
    const term = meta.term || '';
    const examType = meta.exam_type || '';
    const duration = meta.duration || '';
    const date = meta.date || '';
    const instructorsLabel = meta.instructors_label !== undefined ? meta.instructors_label : 'Professor(s):';
    const instructors = meta.instructors || '';
    const logoPath = meta.logo_path || 'logo.jpg';

    // Optional Instructions Box
    let instructionsTex = "";
    if (meta.show_instructions && meta.instructions && meta.instructions.length > 0) {
      const items = meta.instructions
        .filter(l => l.trim().length > 0)
        .map(l => `  \\item ${l.trim()}`)
        .join("\n");
      if (items) {
        instructionsTex = `\\vspace{6pt}
\\noindent
\\begin{tcolorbox}[boxrule=0.25pt, sharp corners, colback=white, colframe=black, top=4pt, bottom=4pt, left=6pt, right=6pt]
\\textbf{Instructions:}
\\begin{itemize}[leftmargin=14pt, itemsep=1pt, topsep=2pt]
${items}
\\end{itemize}
\\end{tcolorbox}`;
      }
    }

    const showLogo = meta.show_logo !== false;
    const showBooklet = meta.show_booklet_version !== false;
    const showInstructors = meta.show_instructors !== false;

    const logoBox = `\\begin{minipage}[c][2.2cm][c]{2.2cm}
\\vfill
\\centering
\\IfFileExists{${logoPath}}{%
  \\includegraphics[width=1.9cm,height=2.0cm,keepaspectratio]{${logoPath}}%
}{%
  \\begin{tikzpicture}[scale=0.45]
    \\draw[thick] (0,0) circle (1.1);
    \\draw[thin] (0,0) circle (0.95);
    \\node at (0,0.5) {\\fontsize{5}{6}\\selectfont \\textbf{İSTANBUL}};
    \\node at (0,0.15) {\\fontsize{5}{6}\\selectfont \\textbf{TEKNİK ÜNİV.}};
    \\node at (0,-0.4) {\\fontsize{6}{7}\\selectfont \\textbf{1773}};
  \\end{tikzpicture}%
}
\\vfill
\\end{minipage}`;

    const titleBox = `\\begin{minipage}[c][2.2cm][c]{\\linewidth}
  \\vspace{2pt}
  {\\textbf{${instDept}}} \\\\[4pt]
  {\\textbf{\\large ${courseCodeName}}}
\\end{minipage}`;

    const bookletBox = `\\begin{minipage}[c][2.2cm][c]{1.2cm}
  \\centering
  \\fbox{\\Large\\textbf{\\ ${bookletVer}\\ }}
\\end{minipage}`;

    let tableSpec = "";
    let firstRow = "";
    let colCount = 3;

    if (showLogo && showBooklet) {
      tableSpec = `\\begin{tabular}{|c|p{\\dimexpr\\textwidth-3.4cm-6\\tabcolsep-4\\arrayrulewidth}|c|}`;
      firstRow = `${logoBox} &\n${titleBox} &\n${bookletBox} \\\\ \\hline`;
      colCount = 3;
    } else if (!showLogo && showBooklet) {
      tableSpec = `\\begin{tabular}{|p{\\dimexpr\\textwidth-1.2cm-4\\tabcolsep-3\\arrayrulewidth}|c|}`;
      firstRow = `${titleBox} &\n${bookletBox} \\\\ \\hline`;
      colCount = 2;
    } else if (showLogo && !showBooklet) {
      tableSpec = `\\begin{tabular}{|c|p{\\dimexpr\\textwidth-2.2cm-4\\tabcolsep-3\\arrayrulewidth}|}`;
      firstRow = `${logoBox} &\n${titleBox} \\\\ \\hline`;
      colCount = 2;
    } else {
      tableSpec = `\\begin{tabular}{|p{\\dimexpr\\textwidth-2\\tabcolsep-2\\arrayrulewidth}|}`;
      firstRow = `${titleBox} \\\\ \\hline`;
      colCount = 1;
    }

    const instructorsLabelTex = instructorsLabel ? `\\textbf{${instructorsLabel}} ` : '';
    const instructorsRow = showInstructors
      ? `\n\\multicolumn{${colCount}}{|p{\\dimexpr\\textwidth-2\\tabcolsep-2\\arrayrulewidth}|}{%\n  ${instructorsLabelTex}${instructors}\n} \\\\ \\hline`
      : '';

    return `% ================= PAGE 1 HEADER =================
\\noindent
${tableSpec}
\\hline
${firstRow}
\\multicolumn{${colCount}}{|p{\\dimexpr\\textwidth-2\\tabcolsep-2\\arrayrulewidth}|}{%
  \\hfill ${term} \\hfill \\vline \\hfill ${examType} \\hfill \\vline \\hfill ${duration} \\hfill \\vline \\hfill ${date} \\hfill
} \\\\ \\hline${instructorsRow}
\\end{tabular}

\\vspace{6pt}

% Student Name / ID / Signature Block
\\noindent
\\begin{tabular}{|p{0.36\\textwidth}|p{0.24\\textwidth}|p{0.28\\textwidth}|}
\\hline
\\textbf{Name:} & \\textbf{ID:} & \\textbf{Signature:} \\\\ \\hline
\\end{tabular}

\\vspace{6pt}

% Dynamic Points / Grading Grid
\\noindent
${gradeTable}
${instructionsTex}

\\vspace{12pt}
`;
  }

  generateQuestions() {
    const questions = this.exam.questions || [];
    const showSolutions = !!this.exam.show_solutions;

    return questions.map((q, i) => {
      const qNum = i + 1;
      const pts = this.getQuestionPoints(q);
      const prompt = this.formatLatexText(q.prompt || '');

      let headerTex = "";
      const imgSrc = q.image_path || q.image_url;
      const imgPos = (q.image_position || "bottom").toLowerCase();

      if (imgSrc) {
        const widthCm = Math.max(1.0, Math.min(18.0, parseFloat(q.image_width_cm) || 6.0));
        const captionTex = q.image_caption ? `\n  \\\\[2pt]{\\small\\textit{${q.image_caption}}}` : "";
        const imgFilename = q.image_path || `figure_q${qNum}.png`;

        if (imgPos === "top") {
          const imageTex = `\\begin{center}
  \\IfFileExists{${imgFilename}}{%
    \\includegraphics[width=${widthCm.toFixed(1)}cm,keepaspectratio]{${imgFilename}}%
  }{%
    \\fbox{\\parbox[c][2.5cm][c]{${widthCm.toFixed(1)}cm}{\\centering \\small\\texttt{[Figure: ${imgFilename}]}}}%
  }${captionTex}
\\end{center}\n\n`;
          if (prompt) {
            headerTex = `\\noindent \\textbf{Question ${qNum}. (${pts} pts.)}\n\n${imageTex}\\noindent ${prompt}\n\n`;
          } else {
            headerTex = `\\noindent \\textbf{Question ${qNum}. (${pts} pts.)}\n\n${imageTex}`;
          }
        } else if (imgPos === "right") {
          const sideWidthCm = Math.min(9.0, Math.max(2.0, widthCm));
          const figInner = `  \\IfFileExists{${imgFilename}}{%
    \\includegraphics[width=${sideWidthCm.toFixed(1)}cm,keepaspectratio]{${imgFilename}}%
  }{%
    \\fbox{\\parbox[c][2.5cm][c]{${sideWidthCm.toFixed(1)}cm}{\\centering \\small\\texttt{[Figure: ${imgFilename}]}}}%
  }${captionTex}`;
          headerTex = `\\noindent
\\begin{minipage}[t]{\\dimexpr\\textwidth-${sideWidthCm.toFixed(1)}cm-12pt\\relax}
  \\vspace{0pt}
  \\textbf{Question ${qNum}. (${pts} pts.)} ${prompt}
\\end{minipage}\\hfill
\\begin{minipage}[t]{${sideWidthCm.toFixed(1)}cm}
  \\vspace{0pt}
  \\centering
${figInner}
\\end{minipage}

\\vspace{6pt}

`;
        } else if (imgPos === "left") {
          const sideWidthCm = Math.min(9.0, Math.max(2.0, widthCm));
          const figInner = `  \\IfFileExists{${imgFilename}}{%
    \\includegraphics[width=${sideWidthCm.toFixed(1)}cm,keepaspectratio]{${imgFilename}}%
  }{%
    \\fbox{\\parbox[c][2.5cm][c]{${sideWidthCm.toFixed(1)}cm}{\\centering \\small\\texttt{[Figure: ${imgFilename}]}}}%
  }${captionTex}`;
          headerTex = `\\noindent
\\begin{minipage}[t]{${sideWidthCm.toFixed(1)}cm}
  \\vspace{0pt}
  \\centering
${figInner}
\\end{minipage}\\hfill
\\begin{minipage}[t]{\\dimexpr\\textwidth-${sideWidthCm.toFixed(1)}cm-12pt\\relax}
  \\vspace{0pt}
  \\textbf{Question ${qNum}. (${pts} pts.)} ${prompt}
\\end{minipage}

\\vspace{6pt}

`;
        } else {
          // bottom (default)
          const imageTex = `\\begin{center}
  \\IfFileExists{${imgFilename}}{%
    \\includegraphics[width=${widthCm.toFixed(1)}cm,keepaspectratio]{${imgFilename}}%
  }{%
    \\fbox{\\parbox[c][2.5cm][c]{${widthCm.toFixed(1)}cm}{\\centering \\small\\texttt{[Figure: ${imgFilename}]}}}%
  }${captionTex}
\\end{center}\n\n`;
          headerTex = `\\noindent \\textbf{Question ${qNum}. (${pts} pts.)} ${prompt}\n\n${imageTex}`;
        }
      } else {
        headerTex = `\\noindent \\textbf{Question ${qNum}. (${pts} pts.)} ${prompt}\n\n`;
      }

      const body = this.renderQuestionBody(q, showSolutions);

      const qTex = `${headerTex}${body}`;
      const isLast = (i === questions.length - 1);
      const spacer = isLast ? "" : (q.page_break_after ? "\n\\newpage\n" : "\n\\vspace{14pt}\n");
      return qTex + spacer;
    }).join("\n");
  }

  renderQuestionBody(q, showSolutions, solSuffix = '') {
    switch (q.type || 'box') {
      case "box":
        return this.renderBox(q, showSolutions, solSuffix);
      case "lines":
        return this.renderLines(q, showSolutions, solSuffix);
      case "dotted":
        return this.renderDotted(q, showSolutions, solSuffix);
      case "grid":
        return this.renderGrid(q, showSolutions, solSuffix);
      case "mcq":
        return this.renderMCQ(q, showSolutions, solSuffix);
      case "tf":
        return this.renderTF(q, showSolutions, solSuffix);
      case "multipart":
        return this.renderMultipart(q, showSolutions);
      case "code":
        return this.renderCode(q, showSolutions, solSuffix);
      case "essay":
        return this.renderEssay(q, showSolutions);
      default:
        return this.renderBox(q, showSolutions, solSuffix);
    }
  }

  renderBox(q, showSolutions, solSuffix = '') {
    const h = Math.max(2.0, parseFloat(q.box_height_cm) || (solSuffix ? 4.0 : 7.0));
    if (showSolutions && q.solution) {
      const sol = this.formatLatexText(q.solution);
      return `\\begin{tcolorbox}[height=${h}cm]
{\\color{solutionblue}\\textbf{[Solution${solSuffix}]}\\newline
${sol}}
\\end{tcolorbox}`;
    }
    return `\\begin{tcolorbox}[height=${h}cm]
\\vspace*{${(h - 0.5).toFixed(1)}cm}
\\end{tcolorbox}`;
  }

  renderLines(q, showSolutions, solSuffix = '') {
    const count = parseInt(q.line_count) || (solSuffix ? 4 : 6);
    let lines = Array(count).fill("\\noindent\\makebox[\\linewidth]{\\rule{\\linewidth}{0.25pt}}\\\\[0.8cm]").join("\n");
    if (showSolutions && q.solution) {
      const sol = this.formatLatexText(q.solution);
      return `\\noindent{\\color{solutionblue}\\textbf{[Solution${solSuffix}]} ${sol}}\\\\[4pt]\n` + lines;
    }
    return lines;
  }

  renderDotted(q, showSolutions, solSuffix = '') {
    const count = parseInt(q.line_count) || (solSuffix ? 4 : 6);
    let lines = Array(count).fill("\\noindent\\makebox[\\linewidth]{\\dotfill}\\\\[0.8cm]").join("\n");
    if (showSolutions && q.solution) {
      const sol = this.formatLatexText(q.solution);
      return `\\noindent{\\color{solutionblue}\\textbf{[Solution${solSuffix}]} ${sol}}\\\\[4pt]\n` + lines;
    }
    return lines;
  }

  renderGrid(q, showSolutions, solSuffix = '') {
    const h = Math.max(2.0, parseFloat(q.box_height_cm) || (solSuffix ? 4.0 : 7.0));
    if (showSolutions && q.solution) {
      const sol = this.formatLatexText(q.solution);
      return `\\begin{tcolorbox}[height=${h}cm]
{\\color{solutionblue}\\textbf{[Solution${solSuffix}]}\\newline
${sol}}
\\end{tcolorbox}`;
    }
    return `\\begin{tcolorbox}[height=${h}cm]
\\begin{tikzpicture}
  \\draw[step=0.5cm,gray!30,very thin] (0,0) grid (\\dimexpr\\linewidth-12pt,${(h - 0.6).toFixed(1)}cm);
\\end{tikzpicture}
\\end{tcolorbox}`;
  }

  renderMCQ(q, showSolutions, solSuffix = '') {
    const choices = q.choices || [];
    const choiceFmt = q.choice_format || "(A)";
    const items = choices.map((c, idx) => {
      const lbl = formatChoiceLabel(idx, choiceFmt);
      let texLbl = lbl;
      if (choiceFmt === "[ ]" || choiceFmt === "box") {
        texLbl = `{\\textbf{[\\quad]}}`;
      }

      if (showSolutions && c.is_correct) {
        return `\\item \\textbf{\\textcolor{solutionblue}{${texLbl} [$\\checkmark$] ${c.text || ''}}}`;
      }
      return `\\item ${texLbl} ${c.text || ''}`;
    }).join("\n");

    let solTex = "";
    if (showSolutions && q.solution) {
      const sol = this.formatLatexText(q.solution);
      solTex = `\n\\vspace{4pt}\n\\noindent{\\color{solutionblue}\\textbf{[Solution${solSuffix}]} ${sol}}`;
    }

    return `\\begin{enumerate}[label=, itemsep=4pt]
${items}
\\end{enumerate}${solTex}`;
  }

  renderTF(q, showSolutions, solSuffix = '') {
    const statements = q.tf_statements || [];
    const rows = statements.map(s => {
      let ans = "";
      if (showSolutions) {
        ans = `\\textbf{\\textcolor{solutionblue}{[${s.is_correct ? 'TRUE' : 'FALSE'}]}} `;
      }
      return `\\textbf{[\\quad]} & ${ans}${s.statement} \\\\[6pt]`;
    }).join("\n");

    let solTex = "";
    if (showSolutions && q.solution) {
      const sol = this.formatLatexText(q.solution);
      solTex = `\n\\vspace{4pt}\n\\noindent{\\color{solutionblue}\\textbf{[Solution${solSuffix}]} ${sol}}`;
    }

    return `\\noindent
\\begin{tabularx}{\\linewidth}{p{1.0cm}X}
${rows}
\\end{tabularx}${solTex}`;
  }

  renderMultipart(q, showSolutions) {
    const mainType = q.main_type || 'none';
    let mainBodyTex = '';
    if (mainType !== 'none') {
      const mainItem = {
        ...q,
        type: mainType,
        show_answer_box: mainType === 'code' ? (q.main_show_answer_box === true) : true
      };
      mainBodyTex = this.renderQuestionBody(mainItem, showSolutions, '') + '\n\\vspace{6pt}\n';
    }

    const subparts = q.subparts || [];
    const subpartsTex = subparts.map(sub => {
      const subPrompt = this.formatLatexText(sub.prompt || '');
      const subBody = this.renderQuestionBody(sub, showSolutions, ` (${sub.label})`);
      return `\\noindent \\textbf{(${sub.label})} \\textbf{(${sub.points} pts.)} ${subPrompt}\n${subBody}`;
    }).join("\n\\vspace{6pt}\n");

    return `${mainBodyTex}${subpartsTex}`;
  }

  renderCode(q, showSolutions, solSuffix = '') {
    const lang = (q.code_language || 'python').toLowerCase();
    const showBox = q.show_answer_box !== false;
    const h = Math.max(2.0, parseFloat(q.box_height_cm) || (solSuffix ? 4.0 : 6.0));
    const codeBlock = `\\begin{lstlisting}[language=${lang}]
${q.code_snippet || ''}
\\end{lstlisting}`;

    if (!showBox) {
      if (showSolutions && q.solution) {
        const sol = this.formatLatexText(q.solution);
        return `${codeBlock}\n\\vspace{4pt}\n\\noindent{\\color{solutionblue}\\textbf{[Solution${solSuffix}]}\\newline\n${sol}}`;
      }
      return codeBlock;
    }

    let box = "";
    if (showSolutions && q.solution) {
      const sol = this.formatLatexText(q.solution);
      box = `\\begin{tcolorbox}[height=${h}cm]
{\\color{solutionblue}\\textbf{[Solution${solSuffix}]}\\newline
${sol}}
\\end{tcolorbox}`;
    } else {
      box = `\\begin{tcolorbox}[height=${h}cm]
\\vspace*{${(h - 0.5).toFixed(1)}cm}
\\end{tcolorbox}`;
    }
    return `${codeBlock}\n\\vspace{4pt}\n${box}`;
  }

  renderEssay(q, showSolutions) {
    const h = Math.max(4.0, parseFloat(q.box_height_cm) || 8.0);
    if (showSolutions && q.solution) {
      const sol = this.formatLatexText(q.solution);
      return `\\begin{tcolorbox}[height=${h}cm]
{\\color{solutionblue}\\textbf{[Grading Rubric \\& Model Answer]}\\newline
${sol}}
\\end{tcolorbox}`;
    }
    return `\\begin{tcolorbox}[height=${h}cm]
\\vspace*{${(h - 0.5).toFixed(1)}cm}
\\end{tcolorbox}`;
  }

  generateOpticalSheet() {
    const meta = this.exam.metadata || {};
    if (!meta.show_optical_sheet) return "";

    const questions = this.exam.questions || [];
    const showSolutions = !!this.exam.show_solutions;
    const mcqItems = [];
    questions.forEach(q => {
      if (q.type === "mcq") {
        mcqItems.push(q);
      } else if (q.type === "multipart") {
        if (q.main_type === "mcq") mcqItems.push(q);
        (q.subparts || []).forEach(sub => {
          if ((sub.type || "box") === "mcq") mcqItems.push(sub);
        });
      }
    });

    const autoCount = meta.optical_auto_count !== false;
    const manualCount = Math.max(1, Math.min(100, parseInt(meta.optical_question_count) || 20));
    const totalQ = autoCount ? (mcqItems.length > 0 ? mcqItems.length : manualCount) : manualCount;
    const choiceCount = Math.max(4, Math.min(5, parseInt(meta.optical_choice_count) || 5));
    const includeId = meta.optical_include_id !== false;
    const newPage = meta.optical_new_page !== false;
    const letters = ["A", "B", "C", "D", "E"].slice(0, choiceCount);

    const bubble = (ltr, filled = false) => filled
      ? `\\tikz[baseline=-0.6ex]\\fill[solutionblue] (0,0) circle (2.0mm) node[white]{\\tiny\\textbf{${ltr}}};`
      : `\\tikz[baseline=-0.6ex]\\draw (0,0) circle (2.0mm) node{\\tiny ${ltr}};`;

    const courseCodeName = [meta.course_code, meta.course_name].filter(Boolean).join(" ");
    const termExam = [meta.term, meta.exam_type].filter(Boolean).join(" --- ");
    const headerInfo = [courseCodeName, termExam].filter(Boolean).join(" — ");

    let topBlockTex = "";
    if (includeId) {
      const bookletVal = (meta.booklet_version || "").trim().toUpperCase();
      const bookletBubbles = ["A", "B", "C", "D"].map(b => bubble(b, showSolutions && bookletVal === b)).join(" ");
      const idRows = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(d =>
        Array.from({ length: 9 }, () => bubble(d, false)).join(" ")
      ).join(" \\\\[2pt]\n");

      topBlockTex = `\\noindent
\\begin{minipage}[t]{0.46\\textwidth}
  \\vspace{0pt}
  \\begin{tabular}{|p{0.92\\linewidth}|}
  \\hline
  \\textbf{Name \\& Surname:} \\\\[8pt] \\hline
  \\textbf{Student ID:} \\\\[8pt] \\hline
  \\textbf{Booklet:} \\hfill ${bookletBubbles} \\\\[4pt] \\hline
  \\textbf{Signature:} \\\\[14pt] \\hline
  \\end{tabular}
\\end{minipage}\\hfill
\\begin{minipage}[t]{0.50\\textwidth}
  \\vspace{0pt}
  \\centering
  \\begin{tcolorbox}[boxrule=0.25pt, sharp corners, colback=white, colframe=black, top=3pt, bottom=3pt, left=4pt, right=4pt]
  \\centering\\textbf{\\footnotesize STUDENT ID}\\\\[3pt]
  ${idRows}
  \\end{tcolorbox}
\\end{minipage}

\\vspace{8pt}
`;
    }

    const rowsPerCol = totalQ <= 20 ? 10 : (totalQ <= 45 ? 15 : 20);
    const colCount = Math.min(4, Math.ceil(totalQ / rowsPerCol));
    const actualRowsPerCol = Math.ceil(totalQ / colCount);
    const colWidth = (0.96 / colCount).toFixed(2);

    const colsTex = Array.from({ length: colCount }, (_, colIdx) => {
      const start = colIdx * actualRowsPerCol;
      const end = Math.min(totalQ, start + actualRowsPerCol);
      const rows = [];
      for (let i = start; i < end; i++) {
        const mcq = mcqItems[i];
        const bbs = letters.map((ltr, cIdx) => {
          const filled = !!(showSolutions && mcq && Array.isArray(mcq.choices) && mcq.choices[cIdx] && mcq.choices[cIdx].is_correct);
          return bubble(ltr, filled);
        }).join(" ");
        rows.push(`\\textbf{${i + 1}.} \\hfill ${bbs}`);
      }
      return `\\begin{minipage}[t]{${colWidth}\\textwidth}
  \\vspace{0pt}
  \\begin{tcolorbox}[boxrule=0.25pt, sharp corners, colback=white, colframe=black!40, top=4pt, bottom=4pt, left=5pt, right=5pt]
  ${rows.join(" \\\\[4pt]\n  ")}
  \\end{tcolorbox}
\\end{minipage}`;
    }).join("\\hfill\n");

    const prefix = newPage ? "\n\\newpage\n" : "\n\\vspace{12pt}\n";
    return `${prefix}% ================= OPTICAL ANSWER SHEET =================
\\begin{tcolorbox}[boxrule=0.5pt, sharp corners, colback=white, colframe=black, top=6pt, bottom=6pt, left=8pt, right=8pt]
{\\large\\textbf{OPTICAL ANSWER SHEET}}${headerInfo ? ` \\hfill {\\small ${headerInfo}}` : ''}
\\vspace{4pt}
\\hrule height 0.8pt
\\vspace{8pt}
${topBlockTex}
\\noindent
${colsTex}
\\end{tcolorbox}`;
  }
}
