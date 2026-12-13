/**
 * ITU LaTeX Exam Studio - Main Application Logic
 */

document.addEventListener("DOMContentLoaded", () => {
  // --- Blank Initial Exam Template ---
  const BLANK_EXAM_TEMPLATE = {
    metadata: {
      institution: "Istanbul Technical University",
      department: "Department of AI & Data Engineering",
      course_code: "YZV 101E",
      course_name: "Introduction to AI",
      booklet_version: "A",
      term: "2025-2026 Fall",
      exam_type: "Midterm Exam",
      duration: "90 mins.",
      instructors_label: "Professor(s):",
      instructors: "Faculty Member",
      date: "",
      room: "",
      instructions: [
        "Write all answers in designated boxes."
      ],
      show_instructions: false,
      show_logo: true,
      show_booklet_version: true,
      show_instructors: true,
      show_footer: true,
      footer_color: "#C9C9C9",
      footer_fields: {
        course_code: true,
        course_name: true,
        term: true,
        exam_type: true,
        booklet_version: false,
        date: false,
        instructors: false,
        page_number: true
      },
      show_optical_sheet: false,
      optical_auto_count: true,
      optical_question_count: 20,
      optical_choice_count: 5,
      optical_include_id: true,
      optical_new_page: true,
      logo_path: "logo.jpg"
    },
    questions: [
      {
        id: "q1",
        type: "box",
        points: 25,
        prompt: "Explain the main differences between supervised and unsupervised learning.",
        box_height_cm: 7.0,
        line_count: 6,
        solution: "",
        page_break_after: false
      }
    ]
  };

  // --- App State ---
  let examData = JSON.parse(JSON.stringify(BLANK_EXAM_TEMPLATE));
  let showSolutions = false;
  let activeTab = "paper";
  let zoomMode = "auto"; // "auto" (fit width) or "manual"
  let currentScale = 1.0;

  // --- DOM Elements ---
  const presetSelect = document.getElementById("presetSelect");
  const solutionToggle = document.getElementById("solutionToggle");
  const btnPrint = document.getElementById("btnPrint");
  const btnExportJson = document.getElementById("btnExportJson");
  const jsonFileInput = document.getElementById("jsonFileInput");
  const btnRandomize = document.getElementById("btnRandomize");
  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const btnToggleSidebar = document.getElementById("btnToggleSidebar");
  const studioContainer = document.querySelector(".studio-container");
  
  const totalScoreDisplay = document.getElementById("totalScoreDisplay");
  const scoreStatusBadge = document.getElementById("scoreStatusBadge");
  const questionCountBadge = document.getElementById("questionCountBadge");
  const questionsContainer = document.getElementById("questionsContainer");

  const tabBtnPaper = document.getElementById("tabBtnPaper");
  const tabBtnLatex = document.getElementById("tabBtnLatex");
  const paperPreviewTab = document.getElementById("paperPreviewTab");
  const paperZoomControls = document.getElementById("paperZoomControls");
  const zoomSelect = document.getElementById("zoomSelect");
  const zoomOptAuto = document.getElementById("zoomOptAuto");
  const latexCodeTab = document.getElementById("latexCodeTab");
  const latexActions = document.getElementById("latexActions");
  const latexCodeDisplay = document.getElementById("latexCodeDisplay");
  const btnCopyLatex = document.getElementById("btnCopyLatex");
  const btnDownloadTex = document.getElementById("btnDownloadTex");

  // Metadata Inputs
  const metaInstitution = document.getElementById("metaInstitution");
  const metaDepartment = document.getElementById("metaDepartment");
  const metaCourseCode = document.getElementById("metaCourseCode");
  const metaBookletVersion = document.getElementById("metaBookletVersion");
  const btnToggleBooklet = document.getElementById("btnToggleBooklet");
  const metaCourseName = document.getElementById("metaCourseName");
  const metaTerm = document.getElementById("metaTerm");
  const metaExamType = document.getElementById("metaExamType");
  const metaDuration = document.getElementById("metaDuration");
  const metaDate = document.getElementById("metaDate");
  const metaInstructorsLabel = document.getElementById("metaInstructorsLabel");
  const metaInstructors = document.getElementById("metaInstructors");
  const btnToggleInstructors = document.getElementById("btnToggleInstructors");
  const metaInstructions = document.getElementById("metaInstructions");
  const btnToggleInstructions = document.getElementById("btnToggleInstructions");
  const metaLogoPath = document.getElementById("metaLogoPath");
  const logoFileInput = document.getElementById("logoFileInput");
  const btnResetLogo = document.getElementById("btnResetLogo");
  const btnToggleLogo = document.getElementById("btnToggleLogo");
  const logoThumbnailImg = document.getElementById("logoThumbnailImg");
  const btnToggleFooter = document.getElementById("btnToggleFooter");
  const metaFooterColor = document.getElementById("metaFooterColor");
  const metaFooterColorHex = document.getElementById("metaFooterColorHex");
  const btnResetFooterColor = document.getElementById("btnResetFooterColor");
  const footerFieldCheckboxes = document.querySelectorAll(".footer-field-cb");
  const btnToggleOptical = document.getElementById("btnToggleOptical");
  const opticalSettingsBody = document.getElementById("opticalSettingsBody");
  const metaOpticalAutoCount = document.getElementById("metaOpticalAutoCount");
  const metaOpticalCount = document.getElementById("metaOpticalCount");
  const metaOpticalChoices = document.getElementById("metaOpticalChoices");
  const metaOpticalIncludeId = document.getElementById("metaOpticalIncludeId");
  const metaOpticalNewPage = document.getElementById("metaOpticalNewPage");

  // Modals
  const randomizerModal = document.getElementById("randomizerModal");
  const btnExecuteRandomize = document.getElementById("btnExecuteRandomize");
  const randomizerResultsArea = document.getElementById("randomizerResultsArea");
  const randomizerResultsList = document.getElementById("randomizerResultsList");
  const btnBulkPrintStudents = document.getElementById("btnBulkPrintStudents");
  const btnBulkPrintSolutions = document.getElementById("btnBulkPrintSolutions");
  let lastGeneratedBooklets = [];

  // --- Initialize App ---
  function init() {
    bindEvents();
    if (presetSelect) presetSelect.value = "blank";
    syncMetadataInputs();
    renderQuestionCards();
    updateTotalScore();
    renderLivePreview();
  }

  // --- Bind Event Listeners ---
  function bindEvents() {
    // Preset Selector
    presetSelect.addEventListener("change", (e) => {
      const val = e.target.value;
      if (val === "blank") {
        examData = JSON.parse(JSON.stringify(BLANK_EXAM_TEMPLATE));
      } else if (EXAM_PRESETS[val]) {
        examData = JSON.parse(JSON.stringify(EXAM_PRESETS[val].data));
      }
      syncMetadataInputs();
      renderQuestionCards();
      updateTotalScore();
      renderLivePreview();
    });

    // Solutions Toggle
    solutionToggle.addEventListener("change", (e) => {
      showSolutions = e.target.checked;
      renderQuestionCards();
      renderLivePreview();
    });

    // Tab Switching
    tabBtnPaper.addEventListener("click", () => switchTab("paper"));
    tabBtnLatex.addEventListener("click", () => switchTab("latex"));

    // Copy & Download LaTeX
    btnCopyLatex.addEventListener("click", copyLatexCode);
    btnDownloadTex.addEventListener("click", downloadLatexFile);

    // Print / PDF
    btnPrint.addEventListener("click", () => {
      switchTab("paper");
      const code = (examData.metadata.course_code || "Sinav").replace(/\s+/g, "_");
      const booklet = examData.metadata.booklet_version ? `_Kitapcik_${examData.metadata.booklet_version}` : "";
      const solSuffix = showSolutions ? "_Cozumler" : "";
      const prevTitle = document.title;
      document.title = `${code}${booklet}${solSuffix}`;
      window.print();
      setTimeout(() => {
        document.title = prevTitle;
      }, 1500);
    });

    // JSON Export / Import
    btnExportJson.addEventListener("click", exportProjectJson);
    jsonFileInput.addEventListener("change", importProjectJson);

    // Theme Toggle
    themeToggleBtn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "light";
      const next = current === "light" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", next);
      themeToggleBtn.innerHTML = next === "dark" 
        ? '<i class="fa-solid fa-sun text-warning"></i>' 
        : '<i class="fa-solid fa-moon"></i>';
    });

    // Zoom Dropdown Control (Google Docs style)
    if (zoomSelect) {
      zoomSelect.addEventListener("change", (e) => {
        const val = e.target.value;
        if (val === "auto") {
          zoomMode = "auto";
        } else {
          zoomMode = "manual";
          currentScale = parseFloat(val);
        }
        applyPaperZoom();
      });
    }

    // Ctrl+Wheel or Meta+Wheel to zoom
    if (paperPreviewTab) {
      paperPreviewTab.addEventListener("wheel", (e) => {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          zoomMode = "manual";
          const delta = e.deltaY < 0 ? 0.05 : -0.05;
          currentScale = Math.min(2.0, Math.max(0.3, Math.round((currentScale + delta) * 100) / 100));
          applyPaperZoom();
        }
      }, { passive: false });
    }

    // Window resize handler for auto-fit
    window.addEventListener("resize", () => {
      if (activeTab === "paper" && zoomMode === "auto") {
        applyPaperZoom();
      }
    });

    // Sidebar Toggle
    if (btnToggleSidebar && studioContainer) {
      btnToggleSidebar.addEventListener("click", () => {
        studioContainer.classList.toggle("sidebar-collapsed");
        const isCollapsed = studioContainer.classList.contains("sidebar-collapsed");
        btnToggleSidebar.title = isCollapsed ? "Sol Menüyü Göster" : "Sol Menüyü Gizle";
        setTimeout(() => {
          if (activeTab === "paper" && zoomMode === "auto") {
            applyPaperZoom();
          }
        }, 260);
      });
    }

    // Metadata form inputs live update
    const metaFields = [
      { el: metaInstitution, key: "institution" },
      { el: metaDepartment, key: "department" },
      { el: metaCourseCode, key: "course_code" },
      { el: metaBookletVersion, key: "booklet_version" },
      { el: metaCourseName, key: "course_name" },
      { el: metaTerm, key: "term" },
      { el: metaExamType, key: "exam_type" },
      { el: metaDuration, key: "duration" },
      { el: metaDate, key: "date" },
      { el: metaInstructorsLabel, key: "instructors_label" },
      { el: metaInstructors, key: "instructors" }
    ];

    metaFields.forEach(f => {
      f.el.addEventListener("input", (e) => {
        examData.metadata[f.key] = e.target.value;
        renderLivePreview();
      });
    });

    metaInstructions.addEventListener("input", (e) => {
      examData.metadata.instructions = e.target.value.split("\n").filter(l => l.trim().length > 0);
      renderLivePreview();
    });

    if (btnToggleInstructions) {
      btnToggleInstructions.addEventListener("click", () => {
        examData.metadata.show_instructions = !examData.metadata.show_instructions;
        updateInstructionsButtonState();
        renderLivePreview();
      });
    }

    // Logo Handlers
    if (logoFileInput) {
      logoFileInput.addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
          const dataUrl = event.target.result;
          examData.metadata.logo_url = dataUrl;
          examData.metadata.logo_path = file.name || "logo.png";
          examData.metadata.show_logo = true;
          if (metaLogoPath) metaLogoPath.value = examData.metadata.logo_path;
          updateLogoButtonState();
          renderLivePreview();
        };
        reader.readAsDataURL(file);
      });
    }

    if (btnResetLogo) {
      btnResetLogo.addEventListener("click", () => {
        examData.metadata.logo_url = "assets/logo.jpg";
        examData.metadata.logo_path = "logo.jpg";
        examData.metadata.show_logo = true;
        if (metaLogoPath) metaLogoPath.value = "logo.jpg";
        updateLogoButtonState();
        renderLivePreview();
      });
    }

    if (btnToggleLogo) {
      btnToggleLogo.addEventListener("click", () => {
        examData.metadata.show_logo = examData.metadata.show_logo === false ? true : false;
        updateLogoButtonState();
        renderLivePreview();
      });
    }

    if (btnToggleBooklet) {
      btnToggleBooklet.addEventListener("click", () => {
        examData.metadata.show_booklet_version = examData.metadata.show_booklet_version === false ? true : false;
        updateBookletButtonState();
        renderLivePreview();
      });
    }

    if (btnToggleInstructors) {
      btnToggleInstructors.addEventListener("click", () => {
        examData.metadata.show_instructors = examData.metadata.show_instructors === false ? true : false;
        updateInstructorsButtonState();
        renderLivePreview();
      });
    }

    if (metaLogoPath) {
      metaLogoPath.addEventListener("input", (e) => {
        examData.metadata.logo_path = e.target.value.trim() || "logo.jpg";
        renderLivePreview();
      });
    }

    // Footer Handlers
    if (btnToggleFooter) {
      btnToggleFooter.addEventListener("click", () => {
        examData.metadata.show_footer = examData.metadata.show_footer === false ? true : false;
        updateFooterButtonState();
        renderLivePreview();
      });
    }

    if (metaFooterColor) {
      metaFooterColor.addEventListener("input", (e) => {
        const val = (e.target.value || "#C9C9C9").toUpperCase();
        examData.metadata.footer_color = val;
        if (metaFooterColorHex) metaFooterColorHex.textContent = val;
        renderLivePreview();
      });
    }

    if (btnResetFooterColor) {
      btnResetFooterColor.addEventListener("click", () => {
        examData.metadata.footer_color = "#C9C9C9";
        if (metaFooterColor) metaFooterColor.value = "#C9C9C9";
        if (metaFooterColorHex) metaFooterColorHex.textContent = "#C9C9C9";
        renderLivePreview();
      });
    }

    footerFieldCheckboxes.forEach(cb => {
      cb.addEventListener("change", () => {
        if (!examData.metadata.footer_fields || typeof examData.metadata.footer_fields !== "object") {
          examData.metadata.footer_fields = {
            course_code: true,
            course_name: true,
            term: true,
            exam_type: true,
            booklet_version: false,
            date: false,
            instructors: false,
            page_number: true
          };
        }
        const field = cb.getAttribute("data-field");
        if (field) {
          examData.metadata.footer_fields[field] = cb.checked;
          renderLivePreview();
        }
      });
    });

    // Optical Answer Sheet Handlers
    if (btnToggleOptical) {
      btnToggleOptical.addEventListener("click", () => {
        examData.metadata.show_optical_sheet = !examData.metadata.show_optical_sheet;
        updateOpticalButtonState();
        renderLivePreview();
      });
    }

    if (metaOpticalAutoCount) {
      metaOpticalAutoCount.addEventListener("change", (e) => {
        examData.metadata.optical_auto_count = e.target.checked;
        if (metaOpticalCount) metaOpticalCount.disabled = e.target.checked;
        renderLivePreview();
      });
    }

    if (metaOpticalCount) {
      metaOpticalCount.addEventListener("input", (e) => {
        examData.metadata.optical_question_count = Math.max(1, Math.min(100, parseInt(e.target.value) || 20));
        renderLivePreview();
      });
    }

    if (metaOpticalChoices) {
      metaOpticalChoices.addEventListener("change", (e) => {
        examData.metadata.optical_choice_count = parseInt(e.target.value) || 5;
        renderLivePreview();
      });
    }

    if (metaOpticalIncludeId) {
      metaOpticalIncludeId.addEventListener("change", (e) => {
        examData.metadata.optical_include_id = e.target.checked;
        renderLivePreview();
      });
    }

    if (metaOpticalNewPage) {
      metaOpticalNewPage.addEventListener("change", (e) => {
        examData.metadata.optical_new_page = e.target.checked;
        renderLivePreview();
      });
    }

    // Add Question buttons
    document.querySelectorAll(".add-q-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const type = btn.getAttribute("data-type");
        addNewQuestion(type);
      });
    });

    // Modals
    btnRandomize.addEventListener("click", () => {
      randomizerModal.classList.add("is-open");
      randomizerResultsArea.style.display = "none";
    });

    btnExecuteRandomize.addEventListener("click", handleRandomizeExecution);

    if (btnBulkPrintStudents) {
      btnBulkPrintStudents.addEventListener("click", () => {
        if (!lastGeneratedBooklets || lastGeneratedBooklets.length === 0) return;
        const code = (examData.metadata.course_code || "Sinav").replace(/\s+/g, "_");
        const filename = `${code}_Tum_Kitapciklar_Sinav`;
        const list = lastGeneratedBooklets.map(b => ({ exam: b.stuExam, isSolution: false }));
        printCombinedExams(list, filename);
      });
    }

    if (btnBulkPrintSolutions) {
      btnBulkPrintSolutions.addEventListener("click", () => {
        if (!lastGeneratedBooklets || lastGeneratedBooklets.length === 0) return;
        const code = (examData.metadata.course_code || "Sinav").replace(/\s+/g, "_");
        const filename = `${code}_Tum_Kitapciklar_Cozumler`;
        const list = lastGeneratedBooklets.map(b => ({ exam: b.solExam, isSolution: true }));
        printCombinedExams(list, filename);
      });
    }

    document.querySelectorAll(".modal-close").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".modal-backdrop").forEach(m => m.classList.remove("is-open"));
      });
    });
  }

  // --- Update Instructions Button Icon & State ---
  function updateInstructionsButtonState() {
    const isShown = !!(examData.metadata && examData.metadata.show_instructions);
    if (btnToggleInstructions) {
      btnToggleInstructions.innerHTML = isShown
        ? '<i class="fa-solid fa-eye text-primary"></i>'
        : '<i class="fa-solid fa-eye-slash text-muted"></i>';
      btnToggleInstructions.title = isShown
        ? 'Yönergeler Kutusunu Sınav Kağıdında Gizle'
        : 'Yönergeler Kutusunu Sınav Kağıdında Göster';
    }
  }

  // --- Update Booklet Button Icon & State ---
  function updateBookletButtonState() {
    const isShown = examData.metadata && examData.metadata.show_booklet_version !== false;
    if (btnToggleBooklet) {
      btnToggleBooklet.innerHTML = isShown
        ? '<i class="fa-solid fa-eye text-primary"></i>'
        : '<i class="fa-solid fa-eye-slash text-muted"></i>';
      btnToggleBooklet.title = isShown
        ? 'Kitapçık Kutusunu Sınav Kağıdında Gizle'
        : 'Kitapçık Kutusunu Sınav Kağıdında Göster';
    }
  }

  // --- Update Instructors Button Icon & State ---
  function updateInstructorsButtonState() {
    const isShown = examData.metadata && examData.metadata.show_instructors !== false;
    if (btnToggleInstructors) {
      btnToggleInstructors.innerHTML = isShown
        ? '<i class="fa-solid fa-eye text-primary"></i>'
        : '<i class="fa-solid fa-eye-slash text-muted"></i>';
      btnToggleInstructors.title = isShown
        ? 'Öğretim Üyesi Satırını Sınav Kağıdında Gizle'
        : 'Öğretim Üyesi Satırını Sınav Kağıdında Göster';
    }
  }

  // --- Update Footer Button Icon & State ---
  function updateFooterButtonState() {
    const isShown = examData.metadata && examData.metadata.show_footer !== false;
    if (btnToggleFooter) {
      btnToggleFooter.innerHTML = isShown
        ? '<i class="fa-solid fa-eye text-primary"></i>'
        : '<i class="fa-solid fa-eye-slash text-muted"></i>';
      btnToggleFooter.title = isShown
        ? 'Alt Bilgiyi Sınav Kağıdında Gizle'
        : 'Alt Bilgiyi Sınav Kağıdında Göster';
    }
  }

  // --- Update Optical Sheet Button Icon & State ---
  function updateOpticalButtonState() {
    const isShown = !!(examData.metadata && examData.metadata.show_optical_sheet);
    if (btnToggleOptical) {
      btnToggleOptical.innerHTML = isShown
        ? '<i class="fa-solid fa-eye text-primary"></i>'
        : '<i class="fa-solid fa-eye-slash text-muted"></i>';
      btnToggleOptical.title = isShown
        ? 'Optik Formu Sınav Sonundan Kaldır'
        : 'Sınav Sonuna Optik Form Ekle';
    }
    if (opticalSettingsBody) {
      opticalSettingsBody.style.display = isShown ? "flex" : "none";
    }
  }

  // --- Update Logo Button Icon & State ---
  function updateLogoButtonState() {
    const isShown = examData.metadata && examData.metadata.show_logo !== false;
    if (btnToggleLogo) {
      btnToggleLogo.innerHTML = isShown
        ? '<i class="fa-solid fa-eye text-primary"></i>'
        : '<i class="fa-solid fa-eye-slash text-muted"></i>';
      btnToggleLogo.title = isShown
        ? 'Logoyu Sınav Kağıdında Gizle'
        : 'Logoyu Sınav Kağıdında Göster';
    }
    if (logoThumbnailImg) {
      let src = (examData.metadata && (examData.metadata.logo_url || examData.metadata.logo_path)) || "assets/logo.jpg";
      if (!src.startsWith("data:") && !src.startsWith("http") && !src.startsWith("assets/")) {
        src = "assets/" + src;
      }
      logoThumbnailImg.src = src;
      logoThumbnailImg.style.opacity = isShown ? "1" : "0.35";
    }
  }

  // --- Collect Metadata From Form Inputs ---
  function collectMetadataFromInputs() {
    if (!examData.metadata) {
      examData.metadata = JSON.parse(JSON.stringify(BLANK_EXAM_TEMPLATE.metadata));
    }
    if (metaInstitution) examData.metadata.institution = metaInstitution.value.trim();
    if (metaDepartment) examData.metadata.department = metaDepartment.value.trim();
    if (metaCourseCode) examData.metadata.course_code = metaCourseCode.value.trim();
    if (metaBookletVersion) examData.metadata.booklet_version = metaBookletVersion.value.trim();
    if (metaCourseName) examData.metadata.course_name = metaCourseName.value.trim();
    if (metaTerm) examData.metadata.term = metaTerm.value.trim();
    if (metaExamType) examData.metadata.exam_type = metaExamType.value.trim();
    if (metaDuration) examData.metadata.duration = metaDuration.value.trim();
    if (metaDate) examData.metadata.date = metaDate.value.trim();
    if (metaInstructorsLabel) examData.metadata.instructors_label = metaInstructorsLabel.value.trim();
    if (metaInstructors) examData.metadata.instructors = metaInstructors.value.trim();
    if (metaInstructions) {
      examData.metadata.instructions = metaInstructions.value
        .split("\n")
        .map(l => l.trim())
        .filter(l => l.length > 0);
    }
    if (metaLogoPath) {
      examData.metadata.logo_path = metaLogoPath.value.trim() || "logo.jpg";
    }
  }

  // --- Sanitize & Build Filename (ders_kodu_sınav_türü_akademik_dönem.json) ---
  function sanitizeForFilename(str) {
    if (!str) return "";
    return str
      .toString()
      .replace(/[\/\\?%*:|"<>]/g, "")
      .trim()
      .replace(/\s+/g, "_");
  }

  function getExamExportFilename(meta, extension = "json") {
    const m = meta || (examData && examData.metadata) || {};
    const courseCode = sanitizeForFilename(m.course_code || m.course_name || "Sinav");
    const examType = sanitizeForFilename(m.exam_type || "Sinav");
    const term = sanitizeForFilename(m.term || "");

    const parts = [courseCode, examType, term].filter(p => p && p.length > 0);
    const baseName = parts.length > 0 ? parts.join("_") : "Sinav";
    return `${baseName}.${extension}`;
  }

  // --- Sync Metadata Form Inputs ---
  function syncMetadataInputs() {
    const meta = examData.metadata || {};
    if (metaInstitution) metaInstitution.value = meta.institution ?? "";
    if (metaDepartment) metaDepartment.value = meta.department ?? "";
    if (metaCourseCode) metaCourseCode.value = meta.course_code ?? "";
    if (metaBookletVersion) metaBookletVersion.value = meta.booklet_version ?? "";
    if (metaCourseName) metaCourseName.value = meta.course_name ?? "";
    if (metaTerm) metaTerm.value = meta.term ?? "";
    if (metaExamType) metaExamType.value = meta.exam_type ?? "";
    if (metaDuration) metaDuration.value = meta.duration ?? "";
    if (metaDate) metaDate.value = meta.date ?? "";
    if (metaInstructorsLabel) metaInstructorsLabel.value = meta.instructors_label ?? "Professor(s):";
    if (metaInstructors) metaInstructors.value = meta.instructors ?? "";
    if (metaInstructions) {
      if (Array.isArray(meta.instructions)) {
        metaInstructions.value = meta.instructions.join("\n");
      } else if (typeof meta.instructions === "string") {
        metaInstructions.value = meta.instructions;
      } else {
        metaInstructions.value = "";
      }
    }
    if (metaLogoPath) metaLogoPath.value = meta.logo_path || "logo.jpg";
    updateInstructionsButtonState();
    updateBookletButtonState();
    updateInstructorsButtonState();
    updateLogoButtonState();
    updateFooterButtonState();
    updateOpticalButtonState();

    const isOpticalAuto = meta.optical_auto_count !== false;
    if (metaOpticalAutoCount) metaOpticalAutoCount.checked = isOpticalAuto;
    if (metaOpticalCount) {
      metaOpticalCount.value = parseInt(meta.optical_question_count) || 20;
      metaOpticalCount.disabled = isOpticalAuto;
    }
    if (metaOpticalChoices) metaOpticalChoices.value = String(parseInt(meta.optical_choice_count) || 5);
    if (metaOpticalIncludeId) metaOpticalIncludeId.checked = meta.optical_include_id !== false;
    if (metaOpticalNewPage) metaOpticalNewPage.checked = meta.optical_new_page !== false;

    const footerColor = (meta.footer_color || "#C9C9C9").toUpperCase();
    if (metaFooterColor) metaFooterColor.value = /^#[0-9A-F]{6}$/i.test(footerColor) ? footerColor : "#C9C9C9";
    if (metaFooterColorHex) metaFooterColorHex.textContent = /^#[0-9A-F]{6}$/i.test(footerColor) ? footerColor : "#C9C9C9";

    const ff = meta.footer_fields || {};
    const defaultTrue = new Set(["course_code", "course_name", "term", "exam_type", "page_number"]);
    footerFieldCheckboxes.forEach(cb => {
      const field = cb.getAttribute("data-field");
      if (!field) return;
      cb.checked = ff[field] !== undefined ? !!ff[field] : defaultTrue.has(field);
    });
  }

  // --- Tab Management ---
  function switchTab(tab) {
    activeTab = tab;
    if (tab === "paper") {
      tabBtnPaper.classList.add("active");
      tabBtnLatex.classList.remove("active");
      paperPreviewTab.style.display = "flex";
      if (paperZoomControls) paperZoomControls.style.display = "flex";
      latexCodeTab.style.display = "none";
      latexActions.style.display = "none";
      requestAnimationFrame(() => applyPaperZoom());
    } else {
      tabBtnLatex.classList.add("active");
      tabBtnPaper.classList.remove("active");
      paperPreviewTab.style.display = "none";
      if (paperZoomControls) paperZoomControls.style.display = "none";
      latexCodeTab.style.display = "flex";
      latexActions.style.display = "flex";
      updateLatexSource();
    }
  }

  // --- Score Calculation ---
  function updateTotalScore() {
    examData.questions.forEach(q => {
      if (q.type === "multipart" && Array.isArray(q.subparts) && q.subparts.length > 0) {
        q.points = q.subparts.reduce((sum, sp) => sum + (parseInt(sp.points) || 0), 0);
      }
    });
    const total = examData.questions.reduce((sum, q) => sum + (parseInt(q.points) || 0), 0);
    if (totalScoreDisplay) totalScoreDisplay.textContent = `${total} / 100`;
    if (questionCountBadge) questionCountBadge.textContent = `${examData.questions.length} Soru (${total} Puan)`;

    if (scoreStatusBadge) {
      if (total === 100) {
        scoreStatusBadge.className = "score-badge-valid";
        scoreStatusBadge.innerHTML = '<i class="fa-solid fa-circle-check"></i> 100 Puan Tam';
      } else {
        scoreStatusBadge.className = "score-badge-warn";
        scoreStatusBadge.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> ${total} / 100 Puan`;
      }
    }
  }

  function createDefaultSubpart(label, type = "box") {
    return {
      label,
      type,
      points: 5,
      prompt: "",
      box_height_cm: 4.0,
      line_count: 4,
      choice_format: "(A)",
      choices: [
        { text: "", is_correct: false },
        { text: "", is_correct: true },
        { text: "", is_correct: false },
        { text: "", is_correct: false }
      ],
      tf_statements: [
        { statement: "", is_correct: true },
        { statement: "", is_correct: false }
      ],
      code_snippet: "",
      code_language: "python",
      show_answer_box: true,
      solution: ""
    };
  }

  function ensureSubpartDefaults(sub) {
    if (!sub.type) sub.type = "box";
    if (!sub.line_count) sub.line_count = 4;
    if (!sub.choice_format) sub.choice_format = "(A)";
    if (!Array.isArray(sub.choices) || sub.choices.length === 0) {
      sub.choices = [
        { text: "", is_correct: false },
        { text: "", is_correct: true },
        { text: "", is_correct: false },
        { text: "", is_correct: false }
      ];
    }
    if (!Array.isArray(sub.tf_statements) || sub.tf_statements.length === 0) {
      sub.tf_statements = [
        { statement: "", is_correct: true },
        { statement: "", is_correct: false }
      ];
    }
    if (sub.code_language === undefined) sub.code_language = "python";
    if (sub.code_snippet === undefined) sub.code_snippet = "";
    if (sub.show_answer_box === undefined) sub.show_answer_box = true;
  }

  // --- Add Question Helper ---
  function addNewQuestion(type) {
    const nextId = "q_" + Date.now();
    const newQ = {
      id: nextId,
      type: type || "box",
      points: 10,
      prompt: "",
      box_height_cm: 7.0,
      line_count: 6,
      choices: [
        { text: "", is_correct: false },
        { text: "", is_correct: true },
        { text: "", is_correct: false },
        { text: "", is_correct: false }
      ],
      choice_columns: 1,
      choice_format: "(A)",
      tf_statements: [
        { statement: "", is_correct: true },
        { statement: "", is_correct: false }
      ],
      subparts: [
        createDefaultSubpart("a", "box"),
        createDefaultSubpart("b", "box")
      ],
      code_snippet: "",
      code_language: "python",
      show_answer_box: true,
      solution: "",
      image_path: "",
      image_url: "",
      image_width_cm: 6.0,
      image_caption: "",
      image_position: "bottom",
      page_break_after: false
    };

    examData.questions.push(newQ);
    renderQuestionCards();
    updateTotalScore();
    renderLivePreview();
  }

  function buildMainTypeDetailsHtml(q, effectiveType, isMultipartMain = false) {
    if (effectiveType === "box" || effectiveType === "grid") {
      return `
        <div class="form-group" style="margin-top: 0.5rem;">
          <label class="form-label">Cevap Kutusu Yüksekliği: <strong>${q.box_height_cm || 7.0} cm</strong></label>
          <input type="range" class="form-control q-box-height-range" min="3" max="18" step="0.5" value="${q.box_height_cm || 7.0}">
        </div>
      `;
    } else if (effectiveType === "lines" || effectiveType === "dotted") {
      return `
        <div class="form-group" style="margin-top: 0.5rem;">
          <label class="form-label">Çizgi Sayısı: <strong>${q.line_count || 6}</strong></label>
          <input type="range" class="form-control q-line-count-range" min="2" max="15" step="1" value="${q.line_count || 6}">
        </div>
      `;
    } else if (effectiveType === "mcq") {
      const choiceFmt = q.choice_format || "(A)";
      const allowMulti = !!q.allow_multiple;
      const choicesHtml = (q.choices || []).map((c, cIdx) => `
        <div class="mcq-choice-row">
          <input type="${allowMulti ? 'checkbox' : 'radio'}" class="q-mcq-correct" name="mcq_correct_${q.id}" ${c.is_correct ? 'checked' : ''} data-choice-idx="${cIdx}" title="Doğru şık olarak işaretle">
          <span class="mcq-choice-badge">${formatChoiceLabel(cIdx, choiceFmt)}</span>
          <input type="text" class="form-control q-choice-text" data-choice-idx="${cIdx}" value="${escapeHtml(c.text || '')}" placeholder="Şık açıklaması...">
          <button class="btn btn-sm btn-icon btn-remove-choice" data-choice-idx="${cIdx}"><i class="fa-solid fa-trash-can text-danger"></i></button>
        </div>
      `).join("");

      return `
        <div style="margin-top: 0.6rem;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.4rem; gap: 8px; flex-wrap: wrap;">
            <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
              <span class="form-label" style="margin-bottom: 0;">Şıklar:</span>
              <select class="form-control q-choice-format" style="width: auto; padding: 0.2rem 0.4rem; font-size: 0.75rem; height: 26px;">
                <option value="(A)" ${choiceFmt === '(A)' ? 'selected' : ''}>(A), (B), (C)</option>
                <option value="A)" ${choiceFmt === 'A)' ? 'selected' : ''}>A), B), C)</option>
                <option value="A." ${choiceFmt === 'A.' ? 'selected' : ''}>A., B., C.</option>
                <option value="(a)" ${choiceFmt === '(a)' ? 'selected' : ''}>(a), (b), (c)</option>
                <option value="a)" ${choiceFmt === 'a)' ? 'selected' : ''}>a), b), c)</option>
                <option value="a." ${choiceFmt === 'a.' ? 'selected' : ''}>a., b., c.</option>
                <option value="(1)" ${choiceFmt === '(1)' ? 'selected' : ''}>(1), (2), (3)</option>
                <option value="1)" ${choiceFmt === '1)' ? 'selected' : ''}>1), 2), 3)</option>
                <option value="1." ${choiceFmt === '1.' ? 'selected' : ''}>1., 2., 3.</option>
                <option value="(i)" ${choiceFmt === '(i)' ? 'selected' : ''}>(i), (ii), (iii)</option>
                <option value="i)" ${choiceFmt === 'i)' ? 'selected' : ''}>i), ii), iii)</option>
                <option value="i." ${choiceFmt === 'i.' ? 'selected' : ''}>i., ii., iii.</option>
                <option value="(I)" ${choiceFmt === '(I)' ? 'selected' : ''}>(I), (II), (III)</option>
                <option value="I)" ${choiceFmt === 'I)' ? 'selected' : ''}>I), II), III)</option>
                <option value="I." ${choiceFmt === 'I.' ? 'selected' : ''}>I., II., III.</option>
                <option value="[ ]" ${choiceFmt === '[ ]' ? 'selected' : ''}>[ ] Boş Kutu</option>
              </select>
              <label style="display: inline-flex; align-items: center; gap: 4px; font-size: 0.74rem; color: var(--text-muted); cursor: pointer; margin: 0;" title="Birden fazla doğru şık işaretlenebilsin (Select all that apply)">
                <input type="checkbox" class="q-mcq-allow-multiple" ${allowMulti ? 'checked' : ''}> Çoklu Doğru
              </label>
            </div>
            <button class="btn btn-sm btn-add-choice"><i class="fa-solid fa-plus"></i> Şık Ekle</button>
          </div>
          ${choicesHtml}
        </div>
      `;
    } else if (effectiveType === "tf") {
      const tfHtml = (q.tf_statements || []).map((t, tIdx) => `
        <div class="mcq-choice-row" style="margin-bottom: 0.4rem;">
          <select class="form-control q-tf-correct" data-tf-idx="${tIdx}" style="width: 90px; padding: 0.2rem 0.4rem; font-size: 0.75rem;">
            <option value="true" ${t.is_correct ? 'selected' : ''}>DOĞRU</option>
            <option value="false" ${!t.is_correct ? 'selected' : ''}>YANLIŞ</option>
          </select>
          <input type="text" class="form-control q-tf-text" data-tf-idx="${tIdx}" value="${escapeHtml(t.statement || '')}" placeholder="Önerme ifadesi...">
          <button class="btn btn-sm btn-icon btn-remove-tf" data-tf-idx="${tIdx}"><i class="fa-solid fa-trash-can text-danger"></i></button>
        </div>
      `).join("");

      return `
        <div style="margin-top: 0.6rem;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.4rem;">
            <span class="form-label" style="margin-bottom: 0;">Doğru / Yanlış Önermeleri:</span>
            <button class="btn btn-sm btn-add-tf"><i class="fa-solid fa-plus"></i> Önerme Ekle</button>
          </div>
          ${tfHtml}
        </div>
      `;
    } else if (effectiveType === "code") {
      const showCodeBox = isMultipartMain ? (q.main_show_answer_box === true) : (q.show_answer_box !== false);
      const boxCheckboxClass = isMultipartMain ? "q-main-code-show-box" : "q-code-show-box";
      return `
        <div class="form-group" style="margin-top: 0.6rem;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 0.25rem;">
            <label class="form-label" style="margin-bottom: 0;">Kod Bloğu:</label>
            <select class="form-control q-code-lang" style="width: 110px; padding: 0.2rem 0.4rem; font-size: 0.75rem;">
              <option value="python" ${q.code_language === 'python' ? 'selected' : ''}>Python</option>
              <option value="cpp" ${q.code_language === 'cpp' ? 'selected' : ''}>C++</option>
              <option value="java" ${q.code_language === 'java' ? 'selected' : ''}>Java</option>
              <option value="sql" ${q.code_language === 'sql' ? 'selected' : ''}>SQL</option>
            </select>
          </div>
          <textarea class="form-control q-code-snippet" style="font-family: var(--font-mono); font-size: 0.8rem; min-height: 80px;" placeholder="Kod bloğunu buraya girin...">${escapeHtml(q.code_snippet || '')}</textarea>
        </div>
        <div class="form-group" style="margin-top: 0.5rem;">
          <label style="display: inline-flex; align-items: center; gap: 6px; font-size: 0.8rem; font-weight: 600; cursor: pointer; margin-bottom: ${showCodeBox ? '0.4rem' : '0'};">
            <input type="checkbox" class="${boxCheckboxClass}" ${showCodeBox ? 'checked' : ''}> Cevap Kutusu Göster
          </label>
          ${showCodeBox ? `
            <div>
              <label class="form-label">Cevap Kutusu Yüksekliği: <strong>${q.box_height_cm || 6.0} cm</strong></label>
              <input type="range" class="form-control q-box-height-range" min="2" max="18" step="0.5" value="${q.box_height_cm || 6.0}">
            </div>
          ` : ''}
        </div>
      `;
    }
    return "";
  }

  // --- Render Question Cards in Editor ---
  function renderQuestionCards() {
    questionsContainer.innerHTML = "";

    examData.questions.forEach((q, index) => {
      const qNum = index + 1;
      const card = document.createElement("div");
      card.className = "q-card";
      card.setAttribute("data-id", q.id);

      let typeDetailsHtml = "";
      if (q.type !== "multipart") {
        typeDetailsHtml = buildMainTypeDetailsHtml(q, q.type, false);
      } else {
        const mainType = q.main_type || "none";
        const mainBodyEditorHtml = mainType !== "none"
          ? buildMainTypeDetailsHtml(q, mainType, true)
          : "";
        const subpartsHtml = (q.subparts || []).map((sub, sIdx) => {
          const subType = sub.type || "box";
          let subDetailsHtml = "";

          if (subType === "box" || subType === "grid") {
            subDetailsHtml = `
              <div style="margin-top: 0.3rem;">
                <label class="form-label" style="font-size: 0.7rem;">Cevap Kutusu: <strong>${sub.box_height_cm || 4.0} cm</strong></label>
                <input type="range" class="form-control q-sub-height" data-sub-idx="${sIdx}" min="2" max="12" step="0.5" value="${sub.box_height_cm || 4.0}">
              </div>
            `;
          } else if (subType === "lines") {
            subDetailsHtml = `
              <div style="margin-top: 0.3rem;">
                <label class="form-label" style="font-size: 0.7rem;">Çizgi Sayısı: <strong>${sub.line_count || 4}</strong></label>
                <input type="range" class="form-control q-sub-line-count" data-sub-idx="${sIdx}" min="2" max="15" step="1" value="${sub.line_count || 4}">
              </div>
            `;
          } else if (subType === "mcq") {
            const subFmt = sub.choice_format || "(A)";
            const subAllowMulti = !!sub.allow_multiple;
            const subChoicesHtml = (sub.choices || []).map((c, cIdx) => `
              <div class="mcq-choice-row">
                <input type="${subAllowMulti ? 'checkbox' : 'radio'}" class="q-sub-mcq-correct" name="sub_mcq_correct_${q.id}_${sIdx}" ${c.is_correct ? 'checked' : ''} data-sub-idx="${sIdx}" data-choice-idx="${cIdx}" title="Doğru şık olarak işaretle">
                <span class="mcq-choice-badge">${formatChoiceLabel(cIdx, subFmt)}</span>
                <input type="text" class="form-control q-sub-choice-text" data-sub-idx="${sIdx}" data-choice-idx="${cIdx}" value="${escapeHtml(c.text || '')}" placeholder="Şık açıklaması...">
                <button class="btn btn-sm btn-icon btn-remove-sub-choice" data-sub-idx="${sIdx}" data-choice-idx="${cIdx}"><i class="fa-solid fa-trash-can text-danger"></i></button>
              </div>
            `).join("");
            subDetailsHtml = `
              <div style="margin-top: 0.4rem;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.3rem; flex-wrap: wrap; gap: 0.3rem;">
                  <div style="display: flex; align-items: center; gap: 0.35rem; flex-wrap: wrap;">
                    <span class="form-label" style="margin-bottom: 0; font-size: 0.72rem;">Şıklar:</span>
                    <select class="form-control q-sub-choice-format" data-sub-idx="${sIdx}" style="width: auto; padding: 0.12rem 0.35rem; font-size: 0.72rem;">
                      <option value="(A)" ${subFmt === '(A)' ? 'selected' : ''}>(A), (B)</option>
                      <option value="A)" ${subFmt === 'A)' ? 'selected' : ''}>A), B)</option>
                      <option value="A." ${subFmt === 'A.' ? 'selected' : ''}>A., B.</option>
                      <option value="(a)" ${subFmt === '(a)' ? 'selected' : ''}>(a), (b)</option>
                      <option value="a)" ${subFmt === 'a)' ? 'selected' : ''}>a), b)</option>
                      <option value="a." ${subFmt === 'a.' ? 'selected' : ''}>a., b.</option>
                      <option value="(1)" ${subFmt === '(1)' ? 'selected' : ''}>(1), (2)</option>
                      <option value="1)" ${subFmt === '1)' ? 'selected' : ''}>1), 2)</option>
                      <option value="1." ${subFmt === '1.' ? 'selected' : ''}>1., 2.</option>
                      <option value="[ ]" ${subFmt === '[ ]' || subFmt === 'box' ? 'selected' : ''}>[ ] Kutu</option>
                    </select>
                    <label style="display: inline-flex; align-items: center; gap: 3px; font-size: 0.71rem; color: var(--text-muted); cursor: pointer; margin: 0;" title="Birden fazla doğru şık işaretlenebilsin (Select all that apply)">
                      <input type="checkbox" class="q-sub-mcq-allow-multiple" data-sub-idx="${sIdx}" ${subAllowMulti ? 'checked' : ''}> Çoklu Doğru
                    </label>
                  </div>
                  <button class="btn btn-sm btn-add-sub-choice" data-sub-idx="${sIdx}" style="font-size: 0.72rem; padding: 0.15rem 0.45rem;"><i class="fa-solid fa-plus"></i> Şık</button>
                </div>
                ${subChoicesHtml}
              </div>
            `;
          } else if (subType === "tf") {
            const subTfHtml = (sub.tf_statements || []).map((s, tIdx) => `
              <div class="tf-row">
                <input type="checkbox" class="q-sub-tf-correct" data-sub-idx="${sIdx}" data-tf-idx="${tIdx}" ${s.is_correct ? 'checked' : ''} title="Doğru ise işaretleyin">
                <span style="font-size: 0.72rem; font-weight: bold; width: 42px;">${s.is_correct ? 'DOĞRU' : 'YANLIŞ'}</span>
                <input type="text" class="form-control q-sub-tf-stmt" data-sub-idx="${sIdx}" data-tf-idx="${tIdx}" value="${escapeHtml(s.statement || '')}" placeholder="Önerme metni...">
                <button class="btn btn-sm btn-icon btn-remove-sub-tf" data-sub-idx="${sIdx}" data-tf-idx="${tIdx}"><i class="fa-solid fa-trash-can text-danger"></i></button>
              </div>
            `).join("");
            subDetailsHtml = `
              <div style="margin-top: 0.4rem;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.3rem;">
                  <span class="form-label" style="margin-bottom: 0; font-size: 0.72rem;">Önermeler:</span>
                  <button class="btn btn-sm btn-add-sub-tf" data-sub-idx="${sIdx}" style="font-size: 0.72rem; padding: 0.15rem 0.45rem;"><i class="fa-solid fa-plus"></i> Önerme</button>
                </div>
                ${subTfHtml}
              </div>
            `;
          } else if (subType === "code") {
            const showSubCodeBox = sub.show_answer_box !== false;
            subDetailsHtml = `
              <div style="margin-top: 0.4rem;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.25rem;">
                  <label class="form-label" style="margin-bottom: 0; font-size: 0.72rem;">Kod Bloğu:</label>
                  <select class="form-control q-sub-code-lang" data-sub-idx="${sIdx}" style="width: 100px; padding: 0.15rem 0.35rem; font-size: 0.72rem;">
                    <option value="python" ${sub.code_language === 'python' ? 'selected' : ''}>Python</option>
                    <option value="cpp" ${sub.code_language === 'cpp' ? 'selected' : ''}>C++</option>
                    <option value="java" ${sub.code_language === 'java' ? 'selected' : ''}>Java</option>
                    <option value="sql" ${sub.code_language === 'sql' ? 'selected' : ''}>SQL</option>
                  </select>
                </div>
                <textarea class="form-control q-sub-code-snippet" data-sub-idx="${sIdx}" style="font-family: var(--font-mono); font-size: 0.76rem; min-height: 70px;" placeholder="Kod bloğunu buraya girin...">${escapeHtml(sub.code_snippet || '')}</textarea>
                <div style="margin-top: 0.35rem;">
                  <label style="display: inline-flex; align-items: center; gap: 6px; font-size: 0.75rem; font-weight: 600; cursor: pointer; margin-bottom: ${showSubCodeBox ? '0.3rem' : '0'};">
                    <input type="checkbox" class="q-sub-code-show-box" data-sub-idx="${sIdx}" ${showSubCodeBox ? 'checked' : ''}> Cevap Kutusu Göster
                  </label>
                  ${showSubCodeBox ? `
                    <div>
                      <label class="form-label" style="font-size: 0.7rem;">Cevap Kutusu: <strong>${sub.box_height_cm || 4.0} cm</strong></label>
                      <input type="range" class="form-control q-sub-height" data-sub-idx="${sIdx}" min="2" max="12" step="0.5" value="${sub.box_height_cm || 4.0}">
                    </div>
                  ` : ''}
                </div>
              </div>
            `;
          }

          return `
            <div class="subpart-item">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.35rem; gap: 0.4rem; flex-wrap: wrap;">
                <div style="display: flex; align-items: center; gap: 0.4rem;">
                  <span style="font-weight: bold; font-size: 0.8rem;">(${sub.label}) Alt Soru:</span>
                  <select class="form-control q-sub-type" data-sub-idx="${sIdx}" style="width: auto; padding: 0.15rem 0.4rem; font-size: 0.72rem;" title="Alt soru tipi">
                    <option value="box" ${subType === 'box' ? 'selected' : ''}>Çerçeveli Kutu</option>
                    <option value="lines" ${subType === 'lines' ? 'selected' : ''}>Çizgili Alan</option>
                    <option value="mcq" ${subType === 'mcq' ? 'selected' : ''}>Çoktan Seçmeli</option>
                    <option value="tf" ${subType === 'tf' ? 'selected' : ''}>Doğru / Yanlış</option>
                    <option value="code" ${subType === 'code' ? 'selected' : ''}>Kod / Snippet</option>
                    <option value="grid" ${subType === 'grid' ? 'selected' : ''}>Kareli / Grid</option>
                  </select>
                </div>
                <div style="display: flex; align-items: center; gap: 0.4rem;">
                  <input type="number" class="form-control q-sub-points" data-sub-idx="${sIdx}" value="${sub.points}" style="width: 50px; text-align: center; font-size: 0.75rem; padding: 0.2rem;">
                  <span style="font-size: 0.75rem; color: var(--text-muted);">Puan</span>
                  <button class="btn btn-sm btn-icon btn-remove-subpart" data-sub-idx="${sIdx}"><i class="fa-solid fa-trash-can text-danger"></i></button>
                </div>
              </div>
              <textarea class="form-control q-sub-prompt" data-sub-idx="${sIdx}" rows="2" style="font-size: 0.8rem;" placeholder="Alt soru metni...">${escapeHtml(sub.prompt || '')}</textarea>
              ${subDetailsHtml}
              <div style="margin-top: 0.4rem; border-top: 1px dashed var(--border-color); padding-top: 0.35rem;">
                <div style="font-size: 0.75rem; font-weight: 600; color: #003399; margin-bottom: 0.2rem; display: flex; align-items: center; gap: 4px;">
                  <i class="fa-solid fa-lightbulb"></i> (${sub.label}) Çözüm:
                </div>
                <textarea class="form-control q-sub-solution" data-sub-idx="${sIdx}" rows="2" style="font-size: 0.8rem;" placeholder="(${sub.label}) alt sorusu için model çözüm...">${escapeHtml(sub.solution || '')}</textarea>
              </div>
            </div>
          `;
        }).join("");

        typeDetailsHtml = `
          <div style="margin-top: 0.55rem; padding: 0.5rem 0.65rem; background: var(--bg-subtle); border: 1px dashed var(--border-color); border-radius: var(--radius-sm);">
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
              <label class="form-label" style="margin-bottom: 0; font-size: 0.78rem;">Ana Soru Gövdesi:</label>
              <select class="form-control q-multipart-main-type" style="width: auto; padding: 0.2rem 0.45rem; font-size: 0.75rem;">
                <option value="none" ${mainType === 'none' ? 'selected' : ''}>Sadece Metin (Varsayılan)</option>
                <option value="code" ${mainType === 'code' ? 'selected' : ''}>Kod Bloğu</option>
                <option value="box" ${mainType === 'box' ? 'selected' : ''}>Çerçeveli Kutu</option>
                <option value="lines" ${mainType === 'lines' ? 'selected' : ''}>Çizgili Alan</option>
                <option value="grid" ${mainType === 'grid' ? 'selected' : ''}>Kareli / Grid</option>
                <option value="mcq" ${mainType === 'mcq' ? 'selected' : ''}>Çoktan Seçmeli</option>
                <option value="tf" ${mainType === 'tf' ? 'selected' : ''}>Doğru / Yanlış</option>
              </select>
            </div>
            ${mainBodyEditorHtml}
          </div>
          <div style="margin-top: 0.6rem;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.4rem; gap: 0.4rem; flex-wrap: wrap;">
              <span class="form-label" style="margin-bottom: 0;">Alt Sorular:</span>
              <div style="display: flex; align-items: center; gap: 0.35rem;">
                <select class="form-control q-add-sub-type" style="width: auto; padding: 0.2rem 0.45rem; font-size: 0.75rem;" title="Eklenecek alt soru tipi">
                  <option value="box">Çerçeveli Kutu</option>
                  <option value="lines">Çizgili Alan</option>
                  <option value="mcq">Çoktan Seçmeli</option>
                  <option value="tf">Doğru / Yanlış</option>
                  <option value="code">Kod / Snippet</option>
                  <option value="grid">Kareli / Grid</option>
                </select>
                <button class="btn btn-sm btn-add-subpart"><i class="fa-solid fa-plus"></i> Alt Soru Ekle</button>
              </div>
            </div>
            ${subpartsHtml}
          </div>
        `;
      }

      const isMultipart = q.type === "multipart";
      if (isMultipart && Array.isArray(q.subparts)) {
        q.points = q.subparts.reduce((sum, sp) => sum + (parseInt(sp.points) || 0), 0);
      }

      card.innerHTML = `
        <div class="q-card-header">
          <div class="q-card-title-group">
            <span class="q-num-badge">Soru ${qNum}</span>
            <span class="q-type-badge">${q.type}</span>
            <div style="display: flex; align-items: center; gap: 0.25rem;">
              <input type="number" class="q-points-input" min="0" max="100" value="${q.points}" ${isMultipart ? 'readonly title="Toplam puan alt soruların toplamından otomatik hesaplanır" style="background-color: var(--bg-tertiary); cursor: not-allowed; opacity: 0.85;"' : ''}>
              <span style="font-size: 0.75rem; font-weight: 600; color: var(--text-muted);">Puan</span>
            </div>
          </div>
          <div class="q-card-actions">
            <button class="btn btn-sm btn-icon btn-move-up" title="Yukarı Taşı" ${index === 0 ? 'disabled' : ''}>
              <i class="fa-solid fa-arrow-up"></i>
            </button>
            <button class="btn btn-sm btn-icon btn-move-down" title="Aşağı Taşı" ${index === examData.questions.length - 1 ? 'disabled' : ''}>
              <i class="fa-solid fa-arrow-down"></i>
            </button>
            <button class="btn btn-sm btn-icon btn-duplicate" title="Soruyu Çoğalt">
              <i class="fa-regular fa-copy"></i>
            </button>
            <button class="btn btn-sm btn-icon btn-delete" title="Soruyu Sil">
              <i class="fa-solid fa-trash-can text-danger"></i>
            </button>
          </div>
        </div>

        <div class="form-group" style="margin-bottom: 0.4rem;">
          <label class="form-label">Soru Metni:</label>
          <textarea class="q-textarea q-prompt-input" placeholder="Soru metnini girin (LaTeX $..$ destekli)...">${escapeHtml(q.prompt || '')}</textarea>
        </div>

        <!-- Question Image / Figure Section -->
        <div style="margin-bottom: 0.6rem;">
          <button type="button" class="btn btn-sm btn-toggle-image" style="padding: 0.2rem 0.55rem; font-size: 0.75rem; display: inline-flex; align-items: center; gap: 5px; ${q.image_url || q.image_path ? 'color: var(--primary); font-weight: 600;' : ''}">
            <i class="fa-solid fa-image"></i> ${q.image_url || q.image_path ? 'Görsel / Şekil Ayarları' : 'Şekil / Görsel Ekle'}
          </button>
        </div>

        <div class="q-image-section" style="${q.image_url || q.image_path ? 'display: block;' : 'display: none;'} margin-bottom: 0.75rem; padding: 0.65rem; background: var(--bg-subtle); border-radius: var(--radius-sm); border: 1px dashed var(--border-color);">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.4rem;">
            <span style="font-size: 0.76rem; font-weight: 700; display: flex; align-items: center; gap: 5px;">
              <i class="fa-solid fa-image text-primary"></i> Soru Görseli / Şekil:
            </span>
            <button type="button" class="btn btn-sm btn-icon btn-remove-image" title="Görseli Kaldır" style="width: 24px; height: 24px;"><i class="fa-solid fa-xmark text-danger"></i></button>
          </div>
          <div style="display: flex; gap: 0.65rem; align-items: flex-start; flex-wrap: wrap;">
            <div style="width: 75px; height: 55px; background: #fff; border: 1px solid var(--border-color); border-radius: var(--radius-sm); overflow: hidden; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
              ${q.image_url || q.image_path ? `<img src="${escapeHtml(q.image_url || q.image_path)}" class="q-img-preview" style="max-width: 100%; max-height: 100%; object-fit: contain;">` : `<i class="fa-regular fa-image text-muted" style="font-size: 1.2rem;"></i>`}
            </div>
            <div style="flex: 1; min-width: 180px; display: flex; flex-direction: column; gap: 0.35rem;">
              <div style="display: flex; gap: 0.4rem; align-items: center;">
                <label class="btn btn-sm" style="margin-bottom: 0; cursor: pointer; padding: 0.2rem 0.5rem; font-size: 0.75rem; white-space: nowrap;">
                  <i class="fa-solid fa-upload"></i> Görsel Seç...
                  <input type="file" class="q-image-file-input" accept="image/*" style="display: none;">
                </label>
                <input type="text" class="form-control q-image-path-input" placeholder="LaTeX dosya adı (örn: sekil.png)" value="${escapeHtml(q.image_path || '')}" style="font-size: 0.75rem; padding: 0.2rem 0.45rem;">
              </div>
              <div style="display: flex; gap: 0.4rem; align-items: center;">
                <span style="font-size: 0.72rem; color: var(--text-muted); white-space: nowrap;">Genişlik: <strong class="q-img-width-label">${q.image_width_cm || 6.0} cm</strong></span>
                <input type="range" class="form-control q-image-width-range" min="2" max="16" step="0.5" value="${q.image_width_cm || 6.0}" style="flex: 1; height: 16px;">
              </div>
              <div style="display: flex; gap: 0.4rem; align-items: center;">
                <span style="font-size: 0.72rem; color: var(--text-muted); white-space: nowrap;"><i class="fa-solid fa-arrows-up-down-left-right"></i> Konum:</span>
                <select class="form-control q-image-position-select" style="font-size: 0.75rem; padding: 0.2rem 0.45rem; flex: 1;">
                  <option value="bottom" ${(q.image_position || 'bottom') === 'bottom' ? 'selected' : ''}>Alt (Metnin altında)</option>
                  <option value="top" ${(q.image_position || 'bottom') === 'top' ? 'selected' : ''}>Üst (Metnin üstünde)</option>
                  <option value="right" ${(q.image_position || 'bottom') === 'right' ? 'selected' : ''}>Sağ (Metin solda, görsel sağda)</option>
                  <option value="left" ${(q.image_position || 'bottom') === 'left' ? 'selected' : ''}>Sol (Görsel solda, metin sağda)</option>
                </select>
              </div>
              <input type="text" class="form-control q-image-caption-input" placeholder="Şekil başlığı / Caption (isteğe bağlı)..." value="${escapeHtml(q.image_caption || '')}" style="font-size: 0.75rem; padding: 0.2rem 0.45rem;">
            </div>
          </div>
        </div>

        ${typeDetailsHtml}

        ${q.type !== 'multipart' ? `
        <div class="q-solution-area">
          <div class="solution-badge">
            <i class="fa-solid fa-lightbulb"></i> Çözüm:
          </div>
          <textarea class="q-textarea q-solution-input" style="min-height: 50px;" placeholder="Bu sorunun çözümü veya puanlama rubriği...">${escapeHtml(q.solution || '')}</textarea>
        </div>
        ` : ''}

        <div style="margin-top: 0.6rem; display: flex; align-items: center; justify-content: flex-end; gap: 0.5rem;">
          <label style="font-size: 0.75rem; font-weight: 600; display: flex; align-items: center; gap: 0.35rem; cursor: pointer; color: var(--text-muted);">
            <input type="checkbox" class="q-pagebreak-toggle" ${q.page_break_after ? 'checked' : ''}>
            <span>Sonrasında Yeni Sayfaya Geç (\\newpage)</span>
          </label>
        </div>
      `;

      // Attach Card Input Listeners
      const promptInput = card.querySelector(".q-prompt-input");
      promptInput.addEventListener("input", (e) => {
        q.prompt = e.target.value;
        renderLivePreview();
      });

      // Image Listeners
      const btnToggleImg = card.querySelector(".btn-toggle-image");
      const imgSection = card.querySelector(".q-image-section");
      const imgFileInput = card.querySelector(".q-image-file-input");
      const imgPathInput = card.querySelector(".q-image-path-input");
      const imgWidthRange = card.querySelector(".q-image-width-range");
      const imgWidthLabel = card.querySelector(".q-img-width-label");
      const imgPosSelect = card.querySelector(".q-image-position-select");
      const imgCaptionInput = card.querySelector(".q-image-caption-input");
      const btnRemoveImg = card.querySelector(".btn-remove-image");

      if (btnToggleImg && imgSection) {
        btnToggleImg.addEventListener("click", () => {
          const isHidden = imgSection.style.display === "none";
          imgSection.style.display = isHidden ? "block" : "none";
          if (isHidden && !q.image_width_cm) {
            q.image_width_cm = 6.0;
          }
        });
      }

      if (imgFileInput) {
        imgFileInput.addEventListener("change", (e) => {
          const file = e.target.files && e.target.files[0];
          if (file) {
            const reader = new FileReader();
            reader.onload = (re) => {
              q.image_url = re.target.result;
              if (!q.image_path) {
                q.image_path = file.name;
                if (imgPathInput) imgPathInput.value = file.name;
              }
              if (!q.image_width_cm) q.image_width_cm = 6.0;
              renderQuestionCards();
              renderLivePreview();
            };
            reader.readAsDataURL(file);
          }
        });
      }

      if (imgPathInput) {
        imgPathInput.addEventListener("input", (e) => {
          q.image_path = e.target.value.trim();
          renderLivePreview();
        });
      }

      if (imgWidthRange) {
        imgWidthRange.addEventListener("input", (e) => {
          q.image_width_cm = parseFloat(e.target.value) || 6.0;
          if (imgWidthLabel) imgWidthLabel.textContent = `${q.image_width_cm} cm`;
          renderLivePreview();
        });
      }

      if (imgPosSelect) {
        imgPosSelect.addEventListener("change", (e) => {
          q.image_position = e.target.value;
          renderLivePreview();
        });
      }

      if (imgCaptionInput) {
        imgCaptionInput.addEventListener("input", (e) => {
          q.image_caption = e.target.value;
          renderLivePreview();
        });
      }

      if (btnRemoveImg) {
        btnRemoveImg.addEventListener("click", () => {
          q.image_url = "";
          q.image_path = "";
          q.image_caption = "";
          q.image_position = "bottom";
          renderQuestionCards();
          renderLivePreview();
        });
      }

      const pointsInput = card.querySelector(".q-points-input");
      if (pointsInput) {
        pointsInput.addEventListener("input", (e) => {
          if (q.type !== "multipart") {
            q.points = parseInt(e.target.value) || 0;
            updateTotalScore();
            renderLivePreview();
          }
        });
      }

      const solutionInput = card.querySelector(".q-solution-input");
      if (solutionInput) {
        solutionInput.addEventListener("input", (e) => {
          q.solution = e.target.value;
          if (showSolutions) renderLivePreview();
        });
      }

      const pageBreakToggle = card.querySelector(".q-pagebreak-toggle");
      pageBreakToggle.addEventListener("change", (e) => {
        q.page_break_after = e.target.checked;
        renderLivePreview();
      });

      // Box Height Slider
      const heightRange = card.querySelector(".q-box-height-range");
      if (heightRange) {
        heightRange.addEventListener("input", (e) => {
          q.box_height_cm = parseFloat(e.target.value);
          const valLabel = heightRange.closest(".form-group")?.querySelector("label strong") || card.querySelector("label strong");
          if (valLabel) {
            valLabel.textContent = `${q.box_height_cm} cm`;
          }
          renderLivePreview();
        });
      }

      // Line count slider
      const lineRange = card.querySelector(".q-line-count-range");
      if (lineRange) {
        lineRange.addEventListener("input", (e) => {
          q.line_count = parseInt(e.target.value);
          const valLabel = lineRange.closest(".form-group")?.querySelector("label strong") || card.querySelector("label strong");
          if (valLabel) {
            valLabel.textContent = `${q.line_count}`;
          }
          renderLivePreview();
        });
      }

      // MCQ Listeners
      const choiceFmtSelect = card.querySelector(".q-choice-format");
      if (choiceFmtSelect) {
        choiceFmtSelect.addEventListener("change", (e) => {
          q.choice_format = e.target.value;
          card.querySelectorAll(".mcq-choice-badge").forEach((badge, cIdx) => {
            badge.textContent = formatChoiceLabel(cIdx, q.choice_format);
          });
          renderLivePreview();
        });
      }

      card.querySelectorAll(".q-choice-text").forEach(cInput => {
        cInput.addEventListener("input", (e) => {
          const cIdx = parseInt(e.target.getAttribute("data-choice-idx"));
          if (q.choices && q.choices[cIdx]) {
            q.choices[cIdx].text = e.target.value;
            renderLivePreview();
          }
        });
      });

      const mcqMultiCb = card.querySelector(".q-mcq-allow-multiple");
      if (mcqMultiCb) {
        mcqMultiCb.addEventListener("change", (e) => {
          q.allow_multiple = e.target.checked;
          if (!q.allow_multiple && Array.isArray(q.choices)) {
            let found = false;
            q.choices.forEach(c => {
              if (c.is_correct) {
                if (!found) found = true;
                else c.is_correct = false;
              }
            });
          }
          renderQuestionCards();
          renderLivePreview();
        });
      }

      card.querySelectorAll(".q-mcq-correct").forEach(r => {
        r.addEventListener("change", (e) => {
          const cIdx = parseInt(e.target.getAttribute("data-choice-idx"));
          if (q.choices && q.choices[cIdx]) {
            if (q.allow_multiple) {
              q.choices[cIdx].is_correct = e.target.checked;
            } else {
              q.choices.forEach((c, idx) => c.is_correct = (idx === cIdx));
            }
            renderLivePreview();
          }
        });
      });

      const btnAddChoice = card.querySelector(".btn-add-choice");
      if (btnAddChoice) {
        btnAddChoice.addEventListener("click", () => {
          q.choices = q.choices || [];
          q.choices.push({ text: "", is_correct: false });
          renderQuestionCards();
          renderLivePreview();
        });
      }

      card.querySelectorAll(".btn-remove-choice").forEach(b => {
        b.addEventListener("click", (e) => {
          const cIdx = parseInt(b.getAttribute("data-choice-idx"));
          if (q.choices && q.choices.length > cIdx) {
            q.choices.splice(cIdx, 1);
            renderQuestionCards();
            renderLivePreview();
          }
        });
      });

      // TF Listeners
      card.querySelectorAll(".q-tf-text").forEach(tInput => {
        tInput.addEventListener("input", (e) => {
          const tIdx = parseInt(e.target.getAttribute("data-tf-idx"));
          q.tf_statements[tIdx].statement = e.target.value;
          renderLivePreview();
        });
      });

      card.querySelectorAll(".q-tf-correct").forEach(tSelect => {
        tSelect.addEventListener("change", (e) => {
          const tIdx = parseInt(e.target.getAttribute("data-tf-idx"));
          q.tf_statements[tIdx].is_correct = (e.target.value === "true");
          renderLivePreview();
        });
      });

      const btnAddTf = card.querySelector(".btn-add-tf");
      if (btnAddTf) {
        btnAddTf.addEventListener("click", () => {
          q.tf_statements = q.tf_statements || [];
          q.tf_statements.push({ statement: "", is_correct: true });
          renderQuestionCards();
          renderLivePreview();
        });
      }

      card.querySelectorAll(".btn-remove-tf").forEach(b => {
        b.addEventListener("click", (e) => {
          const tIdx = parseInt(b.getAttribute("data-tf-idx"));
          q.tf_statements.splice(tIdx, 1);
          renderQuestionCards();
          renderLivePreview();
        });
      });

      // Code Snippet Listeners
      const codeSnippetInput = card.querySelector(".q-code-snippet");
      if (codeSnippetInput) {
        codeSnippetInput.addEventListener("input", (e) => {
          q.code_snippet = e.target.value;
          renderLivePreview();
        });
      }

      const codeLangSelect = card.querySelector(".q-code-lang");
      if (codeLangSelect) {
        codeLangSelect.addEventListener("change", (e) => {
          q.code_language = e.target.value;
          renderLivePreview();
        });
      }

      const codeShowBoxCb = card.querySelector(".q-code-show-box");
      if (codeShowBoxCb) {
        codeShowBoxCb.addEventListener("change", (e) => {
          q.show_answer_box = e.target.checked;
          renderQuestionCards();
          renderLivePreview();
        });
      }

      const mainTypeSelect = card.querySelector(".q-multipart-main-type");
      if (mainTypeSelect) {
        mainTypeSelect.addEventListener("change", (e) => {
          q.main_type = e.target.value;
          ensureSubpartDefaults(q);
          if (q.main_show_answer_box === undefined) q.main_show_answer_box = false;
          renderQuestionCards();
          renderLivePreview();
        });
      }

      const mainCodeShowBoxCb = card.querySelector(".q-main-code-show-box");
      if (mainCodeShowBoxCb) {
        mainCodeShowBoxCb.addEventListener("change", (e) => {
          q.main_show_answer_box = e.target.checked;
          renderQuestionCards();
          renderLivePreview();
        });
      }

      // Multipart Listeners
      card.querySelectorAll(".q-sub-type").forEach(sel => {
        sel.addEventListener("change", (e) => {
          const sIdx = parseInt(e.target.getAttribute("data-sub-idx"));
          const sub = q.subparts[sIdx];
          sub.type = e.target.value;
          ensureSubpartDefaults(sub);
          renderQuestionCards();
          renderLivePreview();
        });
      });

      card.querySelectorAll(".q-sub-prompt").forEach(sp => {
        sp.addEventListener("input", (e) => {
          const sIdx = parseInt(e.target.getAttribute("data-sub-idx"));
          q.subparts[sIdx].prompt = e.target.value;
          renderLivePreview();
        });
      });

      card.querySelectorAll(".q-sub-points").forEach(sp => {
        sp.addEventListener("input", (e) => {
          const sIdx = parseInt(e.target.getAttribute("data-sub-idx"));
          q.subparts[sIdx].points = parseInt(e.target.value) || 0;
          if (q.type === "multipart") {
            q.points = q.subparts.reduce((sum, sub) => sum + (parseInt(sub.points) || 0), 0);
            const ptsInput = card.querySelector(".q-points-input");
            if (ptsInput) ptsInput.value = q.points;
          }
          updateTotalScore();
          renderLivePreview();
        });
      });

      card.querySelectorAll(".q-sub-height").forEach(sp => {
        sp.addEventListener("input", (e) => {
          const sIdx = parseInt(e.target.getAttribute("data-sub-idx"));
          q.subparts[sIdx].box_height_cm = parseFloat(e.target.value);
          const lbl = e.target.previousElementSibling;
          if (lbl && lbl.querySelector("strong")) {
            lbl.querySelector("strong").textContent = `${q.subparts[sIdx].box_height_cm} cm`;
          }
          renderLivePreview();
        });
      });

      card.querySelectorAll(".q-sub-line-count").forEach(sp => {
        sp.addEventListener("input", (e) => {
          const sIdx = parseInt(e.target.getAttribute("data-sub-idx"));
          q.subparts[sIdx].line_count = parseInt(e.target.value) || 4;
          const lbl = e.target.previousElementSibling;
          if (lbl && lbl.querySelector("strong")) {
            lbl.querySelector("strong").textContent = `${q.subparts[sIdx].line_count}`;
          }
          renderLivePreview();
        });
      });

      card.querySelectorAll(".q-sub-choice-format").forEach(sel => {
        sel.addEventListener("change", (e) => {
          const sIdx = parseInt(e.target.getAttribute("data-sub-idx"));
          q.subparts[sIdx].choice_format = e.target.value;
          renderQuestionCards();
          renderLivePreview();
        });
      });

      card.querySelectorAll(".q-sub-choice-text").forEach(inp => {
        inp.addEventListener("input", (e) => {
          const sIdx = parseInt(e.target.getAttribute("data-sub-idx"));
          const cIdx = parseInt(e.target.getAttribute("data-choice-idx"));
          q.subparts[sIdx].choices[cIdx].text = e.target.value;
          renderLivePreview();
        });
      });

      card.querySelectorAll(".q-sub-mcq-allow-multiple").forEach(cb => {
        cb.addEventListener("change", (e) => {
          const sIdx = parseInt(e.target.getAttribute("data-sub-idx"));
          const sub = q.subparts[sIdx];
          sub.allow_multiple = e.target.checked;
          if (!sub.allow_multiple && Array.isArray(sub.choices)) {
            let found = false;
            sub.choices.forEach(c => {
              if (c.is_correct) {
                if (!found) found = true;
                else c.is_correct = false;
              }
            });
          }
          renderQuestionCards();
          renderLivePreview();
        });
      });

      card.querySelectorAll(".q-sub-mcq-correct").forEach(r => {
        r.addEventListener("change", (e) => {
          const sIdx = parseInt(e.target.getAttribute("data-sub-idx"));
          const cIdx = parseInt(e.target.getAttribute("data-choice-idx"));
          const sub = q.subparts[sIdx];
          if (sub && sub.choices && sub.choices[cIdx]) {
            if (sub.allow_multiple) {
              sub.choices[cIdx].is_correct = e.target.checked;
            } else {
              sub.choices.forEach((c, idx) => c.is_correct = (idx === cIdx));
            }
            renderLivePreview();
          }
        });
      });

      card.querySelectorAll(".btn-add-sub-choice").forEach(b => {
        b.addEventListener("click", () => {
          const sIdx = parseInt(b.getAttribute("data-sub-idx"));
          q.subparts[sIdx].choices = q.subparts[sIdx].choices || [];
          q.subparts[sIdx].choices.push({ text: "", is_correct: false });
          renderQuestionCards();
          renderLivePreview();
        });
      });

      card.querySelectorAll(".btn-remove-sub-choice").forEach(b => {
        b.addEventListener("click", () => {
          const sIdx = parseInt(b.getAttribute("data-sub-idx"));
          const cIdx = parseInt(b.getAttribute("data-choice-idx"));
          q.subparts[sIdx].choices.splice(cIdx, 1);
          renderQuestionCards();
          renderLivePreview();
        });
      });

      card.querySelectorAll(".q-sub-tf-stmt").forEach(inp => {
        inp.addEventListener("input", (e) => {
          const sIdx = parseInt(e.target.getAttribute("data-sub-idx"));
          const tIdx = parseInt(e.target.getAttribute("data-tf-idx"));
          q.subparts[sIdx].tf_statements[tIdx].statement = e.target.value;
          renderLivePreview();
        });
      });

      card.querySelectorAll(".q-sub-tf-correct").forEach(cb => {
        cb.addEventListener("change", (e) => {
          const sIdx = parseInt(e.target.getAttribute("data-sub-idx"));
          const tIdx = parseInt(e.target.getAttribute("data-tf-idx"));
          q.subparts[sIdx].tf_statements[tIdx].is_correct = e.target.checked;
          renderQuestionCards();
          renderLivePreview();
        });
      });

      card.querySelectorAll(".btn-add-sub-tf").forEach(b => {
        b.addEventListener("click", () => {
          const sIdx = parseInt(b.getAttribute("data-sub-idx"));
          q.subparts[sIdx].tf_statements = q.subparts[sIdx].tf_statements || [];
          q.subparts[sIdx].tf_statements.push({ statement: "", is_correct: true });
          renderQuestionCards();
          renderLivePreview();
        });
      });

      card.querySelectorAll(".btn-remove-sub-tf").forEach(b => {
        b.addEventListener("click", () => {
          const sIdx = parseInt(b.getAttribute("data-sub-idx"));
          const tIdx = parseInt(b.getAttribute("data-tf-idx"));
          q.subparts[sIdx].tf_statements.splice(tIdx, 1);
          renderQuestionCards();
          renderLivePreview();
        });
      });

      card.querySelectorAll(".q-sub-code-lang").forEach(sel => {
        sel.addEventListener("change", (e) => {
          const sIdx = parseInt(e.target.getAttribute("data-sub-idx"));
          q.subparts[sIdx].code_language = e.target.value;
          renderLivePreview();
        });
      });

      card.querySelectorAll(".q-sub-code-snippet").forEach(ta => {
        ta.addEventListener("input", (e) => {
          const sIdx = parseInt(e.target.getAttribute("data-sub-idx"));
          q.subparts[sIdx].code_snippet = e.target.value;
          renderLivePreview();
        });
      });

      card.querySelectorAll(".q-sub-code-show-box").forEach(cb => {
        cb.addEventListener("change", (e) => {
          const sIdx = parseInt(e.target.getAttribute("data-sub-idx"));
          q.subparts[sIdx].show_answer_box = e.target.checked;
          renderQuestionCards();
          renderLivePreview();
        });
      });

      card.querySelectorAll(".q-sub-solution").forEach(sp => {
        sp.addEventListener("input", (e) => {
          const sIdx = parseInt(e.target.getAttribute("data-sub-idx"));
          q.subparts[sIdx].solution = e.target.value;
          if (showSolutions) renderLivePreview();
        });
      });

      const btnAddSubpart = card.querySelector(".btn-add-subpart");
      if (btnAddSubpart) {
        btnAddSubpart.addEventListener("click", () => {
          q.subparts = q.subparts || [];
          const labels = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"];
          const nextLabel = labels[q.subparts.length] || `part_${q.subparts.length + 1}`;
          const addTypeSelect = card.querySelector(".q-add-sub-type");
          const chosenType = addTypeSelect ? addTypeSelect.value : "box";
          q.subparts.push(createDefaultSubpart(nextLabel, chosenType));
          if (q.type === "multipart") {
            q.points = q.subparts.reduce((sum, sub) => sum + (parseInt(sub.points) || 0), 0);
          }
          renderQuestionCards();
          updateTotalScore();
          renderLivePreview();
        });
      }

      card.querySelectorAll(".btn-remove-subpart").forEach(b => {
        b.addEventListener("click", () => {
          const sIdx = parseInt(b.getAttribute("data-sub-idx"));
          q.subparts.splice(sIdx, 1);
          if (q.type === "multipart") {
            q.points = q.subparts.reduce((sum, sub) => sum + (parseInt(sub.points) || 0), 0);
          }
          renderQuestionCards();
          updateTotalScore();
          renderLivePreview();
        });
      });

      // Move / Duplicate / Delete Card Actions
      card.querySelector(".btn-move-up").addEventListener("click", () => {
        if (index > 0) {
          const temp = examData.questions[index];
          examData.questions[index] = examData.questions[index - 1];
          examData.questions[index - 1] = temp;
          renderQuestionCards();
          renderLivePreview();
        }
      });

      card.querySelector(".btn-move-down").addEventListener("click", () => {
        if (index < examData.questions.length - 1) {
          const temp = examData.questions[index];
          examData.questions[index] = examData.questions[index + 1];
          examData.questions[index + 1] = temp;
          renderQuestionCards();
          renderLivePreview();
        }
      });

      card.querySelector(".btn-duplicate").addEventListener("click", () => {
        const copy = JSON.parse(JSON.stringify(q));
        copy.id = "q_" + Date.now();
        examData.questions.splice(index + 1, 0, copy);
        renderQuestionCards();
        updateTotalScore();
        renderLivePreview();
      });

      card.querySelector(".btn-delete").addEventListener("click", () => {
        if (confirm(`Soru ${qNum}'i silmek istediğinizden emin misiniz?`)) {
          examData.questions.splice(index, 1);
          renderQuestionCards();
          updateTotalScore();
          renderLivePreview();
        }
      });

      questionsContainer.appendChild(card);
    });
  }

  // --- Page HTML Construction Helpers ---
  function buildPage1HeaderHtml(meta, questions, totalPts) {
    const inst = escapeHtml(meta.institution || "");
    const dept = escapeHtml(meta.department || "");
    const instDept = [inst, dept].filter(Boolean).join(" — ");

    const courseCode = escapeHtml(meta.course_code || "");
    const courseName = escapeHtml(meta.course_name || "");
    const courseCodeName = [courseCode, courseName].filter(Boolean).join(" ");

    const bookletVer = escapeHtml(meta.booklet_version || "");
    const term = escapeHtml(meta.term || "");
    const examType = escapeHtml(meta.exam_type || "");
    const duration = escapeHtml(meta.duration || "");
    const date = escapeHtml(meta.date || "");
    const instructorsLabel = escapeHtml(meta.instructors_label !== undefined ? meta.instructors_label : "Professor(s):");
    const instructors = escapeHtml(meta.instructors || "");

    const qCols = questions.map((_, i) => `<th>${i + 1}</th>`).join("");
    const ptCols = questions.map(q => `<td class="paper-grades-pt-cell">/ ${q.points || 0}</td>`).join("");

    const isLogoVisible = meta.show_logo !== false;
    const isBookletVisible = meta.show_booklet_version !== false;
    const isInstructorsVisible = meta.show_instructors !== false;

    let logoCellHtml = "";
    if (isLogoVisible) {
      let logoSrc = meta.logo_url || meta.logo_path || "assets/logo.jpg";
      if (!logoSrc.startsWith("data:") && !logoSrc.startsWith("http") && !logoSrc.startsWith("assets/")) {
        logoSrc = "assets/" + logoSrc;
      }
      logoCellHtml = `
        <td class="paper-logo-cell" rowspan="2">
          <img src="${escapeHtml(logoSrc)}" alt="Logo" class="paper-logo-img">
        </td>
      `;
    }

    let bookletCellHtml = "";
    if (isBookletVisible) {
      bookletCellHtml = `
        <td class="paper-booklet-box" rowspan="2">
          ${bookletVer || '&nbsp;'}
        </td>
      `;
    }

    let colCount = 1;
    if (isLogoVisible) colCount++;
    if (isBookletVisible) colCount++;

    const instructorsRowHtml = isInstructorsVisible ? `
        <tr>
          <td colspan="${colCount}" class="paper-meta-row" style="border-top: 1px solid #000;">
            ${instructorsLabel ? `<strong>${instructorsLabel}</strong> ` : ''}${instructors}
          </td>
        </tr>` : "";

    return `
      <!-- Page 1 ITU Official Header -->
      <table class="paper-header-table">
        <tr>
          ${logoCellHtml}
          <td>
            <div class="paper-title-dept">${instDept || '&nbsp;'}</div>
            <div class="paper-course-code">${courseCodeName || '&nbsp;'}</div>
          </td>
          ${bookletCellHtml}
        </tr>
        <tr>
          <td class="paper-meta-row">
            <div class="paper-meta-split">
              <span class="paper-meta-item">${term || '&nbsp;'}</span>
              <span class="paper-meta-divider"></span>
              <span class="paper-meta-item">${examType || '&nbsp;'}</span>
              <span class="paper-meta-divider"></span>
              <span class="paper-meta-item">${duration || '&nbsp;'}</span>
              <span class="paper-meta-divider"></span>
              <span class="paper-meta-item">${date || '&nbsp;'}</span>
            </div>
          </td>
        </tr>${instructorsRowHtml}
      </table>

      <!-- Student Name / ID / Signature Box -->
      <table class="paper-student-table">
        <tr>
          <td style="width: 45%;"><strong>Name:</strong></td>
          <td style="width: 25%;"><strong>ID:</strong></td>
          <td style="width: 30%;"><strong>Signature:</strong></td>
        </tr>
      </table>

      <!-- Dynamic Points Table -->
      <table class="paper-grades-table">
        <tr>
          <th class="paper-grades-label">Question</th>
          ${qCols}
          <th>Total</th>
        </tr>
        <tr>
          <td class="paper-grades-label" style="font-weight: bold;">Point</td>
          ${ptCols}
          <td class="paper-grades-pt-cell" style="font-weight: bold;">/ ${totalPts}</td>
        </tr>
      </table>

      ${meta.show_instructions && meta.instructions && meta.instructions.length > 0 ? `
        <!-- Exam Instructions Box -->
        <div class="paper-instructions-box">
          <div class="paper-instructions-title">Instructions:</div>
          <ul class="paper-instructions-list">
            ${meta.instructions.filter(l => l.trim().length > 0).map(l => `<li>${escapeHtml(l.trim())}</li>`).join("")}
          </ul>
        </div>
      ` : ''}
    `;
  }

  function buildSubsequentHeaderHtml(meta) {
    const inst = escapeHtml(meta.institution || "");
    const dept = escapeHtml(meta.department || "");
    const instDept = [inst, dept].filter(Boolean).join(" — ");

    return `
      <div class="paper-subsequent-header">
        <div class="paper-sub-inst-title">${instDept || '&nbsp;'}</div>
        <table class="paper-student-table">
          <tr>
            <td style="width: 45%;"><strong>Name:</strong></td>
            <td style="width: 25%;"><strong>ID:</strong></td>
            <td style="width: 30%;"><strong>Signature:</strong></td>
          </tr>
        </table>
      </div>
    `;
  }

  function buildQuestionBodyHtml(item, isSolutions, options = null, subLabel = null) {
    const type = item.type || "box";
    const solTitle = subLabel ? `[Solution (${subLabel})]:` : `[Solution]:`;
    const hasSolText = !!(isSolutions && item.solution);
    const solSlice = options && options.solutionSlice !== undefined ? options.solutionSlice : item.solution;
    const showSol = hasSolText && solSlice !== null && (solSlice || !options || options.solutionSlice === undefined);

    if (options && options.solutionOnly) {
      if (!showSol) return "";
      const usesBox = (type === "box" || type === "grid" || type === "essay" || (type === "code" && item.show_answer_box !== false));
      const contTitle = options.isSolContinuation ? `${solTitle} (cont.)` : solTitle;
      if (usesBox) {
        return `
          <div class="paper-q-box" style="min-height: 0; height: auto;">
            <div class="paper-solution-box"><strong>${contTitle}</strong><br>${formatExamText(solSlice)}</div>
          </div>
        `;
      }
      return `<div class="paper-solution-box" style="margin-top: 6px;"><strong>${contTitle}</strong><br>${formatExamText(solSlice)}</div>`;
    }

    if (type === "box") {
      const hCm = Math.max(2.0, parseFloat(item.box_height_cm) || (subLabel ? 4.0 : 7.0));
      return `
        <div class="paper-q-box" style="min-height: ${hCm * 10}mm; height: auto;">
          ${showSol ? `<div class="paper-solution-box"><strong>${solTitle}</strong><br>${formatExamText(solSlice)}</div>` : ''}
        </div>
      `;
    } else if (type === "lines") {
      const count = parseInt(item.line_count) || (subLabel ? 4 : 6);
      const lines = Array(count).fill('<div class="paper-line"></div>').join("");
      return `
        <div class="paper-q-lines">
          ${showSol ? `<div class="paper-solution-box"><strong>${solTitle}</strong> ${formatExamText(solSlice)}</div>` : ''}
          ${lines}
        </div>
      `;
    } else if (type === "dotted") {
      const count = parseInt(item.line_count) || (subLabel ? 4 : 6);
      const lines = Array(count).fill('<div class="paper-dotted-line"></div>').join("");
      return `
        <div class="paper-q-lines">
          ${showSol ? `<div class="paper-solution-box"><strong>${solTitle}</strong> ${formatExamText(solSlice)}</div>` : ''}
          ${lines}
        </div>
      `;
    } else if (type === "grid") {
      const hCm = Math.max(2.0, parseFloat(item.box_height_cm) || (subLabel ? 4.0 : 7.0));
      return `
        <div class="paper-grid-box" style="min-height: ${hCm * 10}mm; height: auto;">
          ${showSol ? `<div class="paper-solution-box" style="position: relative; z-index: 2; margin: 4px;"><strong>${solTitle}</strong><br>${formatExamText(solSlice)}</div>` : ''}
        </div>
      `;
    } else if (type === "mcq") {
      const choiceFmt = item.choice_format || "(A)";
      const allChoices = item.choices || [];
      const [cStart, cEnd] = (options && Array.isArray(options.choiceRange))
        ? options.choiceRange
        : [0, allChoices.length];
      const choices = allChoices.slice(cStart, cEnd).map((c, relIdx) => {
        const cIdx = cStart + relIdx;
        let lbl = formatChoiceLabel(cIdx, choiceFmt);
        if (lbl.startsWith("[ ]")) {
          const rem = lbl.substring(3).trim();
          lbl = `<span style="font-family: monospace; font-weight: bold; margin-right: 4px;">[&nbsp;&nbsp;&nbsp;]</span>` + (rem ? escapeHtml(rem) : "");
        }
        const isCorrect = isSolutions && c.is_correct;
        return `
          <div style="margin: 5px 0; ${isCorrect ? 'font-weight: bold; color: #003399;' : ''}">
            ${lbl} ${escapeHtml(c.text)} ${isCorrect ? '<span style="color:#003399; margin-left: 4px;">[✓]</span>' : ''}
          </div>
        `;
      }).join("");
      return `
        <div style="margin-left: 8px;">${choices}</div>
        ${showSol ? `<div class="paper-solution-box" style="margin-top: 6px;"><strong>${solTitle}</strong> ${formatExamText(solSlice)}</div>` : ''}
      `;
    } else if (type === "tf") {
      const allRows = item.tf_statements || [];
      const [tStart, tEnd] = (options && Array.isArray(options.tfRange))
        ? options.tfRange
        : [0, allRows.length];
      const rows = allRows.slice(tStart, tEnd).map(s => {
        let ans = "";
        if (isSolutions) {
          ans = `<strong style="color: #003399;">[${s.is_correct ? 'TRUE' : 'FALSE'}]</strong> `;
        }
        return `
          <div style="margin: 6px 0;">
            <span style="font-family: monospace; font-weight: bold; margin-right: 8px;">[&nbsp;&nbsp;&nbsp;]</span>
            ${ans}${escapeHtml(s.statement)}
          </div>
        `;
      }).join("");
      return `
        <div style="margin-left: 4px;">${rows}</div>
        ${showSol ? `<div class="paper-solution-box" style="margin-top: 6px;"><strong>${solTitle}</strong> ${formatExamText(solSlice)}</div>` : ''}
      `;
    } else if (type === "code") {
      const hCm = Math.max(2.0, parseFloat(item.box_height_cm) || (subLabel ? 4.0 : 6.0));
      const showCode = !options || options.codeSlice !== null;
      const codeText = options && options.codeSlice !== undefined ? options.codeSlice : (item.code_snippet || '');
      const boxEnabled = item.show_answer_box !== false;
      const includeTail = !options || options.showBox !== false;
      const codeHtml = showCode
        ? `<pre class="paper-code-block">${escapeHtml(codeText)}</pre>`
        : "";
      let boxHtml = "";
      if (includeTail) {
        if (boxEnabled) {
          boxHtml = `<div class="paper-q-box" style="min-height: ${hCm * 10}mm; height: auto;">
            ${showSol ? `<div class="paper-solution-box"><strong>${solTitle}</strong><br>${formatExamText(solSlice)}</div>` : ''}
          </div>`;
        } else if (showSol) {
          boxHtml = `<div class="paper-solution-box" style="margin-top: 6px;"><strong>${solTitle}</strong><br>${formatExamText(solSlice)}</div>`;
        }
      }
      return `${codeHtml}${boxHtml}`;
    } else if (type === "essay") {
      const hCm = Math.max(4.0, parseFloat(item.box_height_cm) || 8.0);
      return `
        <div class="paper-q-box" style="min-height: ${hCm * 10}mm; height: auto;">
          ${showSol ? `<div class="paper-solution-box"><strong>[Grading Rubric & Model Answer]:</strong><br>${formatExamText(solSlice)}</div>` : ''}
        </div>
      `;
    }
    return "";
  }

  function buildSingleQuestionHtml(q, qNum, isSolutions, options = null) {
    let bodyHtml = "";

    if (q.type === "multipart") {
      const mainType = q.main_type || "none";
      const showMainBody = (!options || options.showMainBody !== false) && mainType !== "none";
      const mainBodyHtml = showMainBody
        ? buildQuestionBodyHtml(
            { ...q, type: mainType, show_answer_box: mainType === "code" ? (q.main_show_answer_box === true) : true },
            isSolutions,
            options ? (options.mainOptions || null) : null,
            null
          )
        : "";
      const entries = (options && Array.isArray(options.subIndices))
        ? options.subIndices
        : (q.subparts || []).map((_, subIdx) => ({ subIdx, subOptions: null }));
      const subparts = entries.map(({ subIdx, subOptions }) => {
        const sub = (q.subparts || [])[subIdx];
        if (!sub) return "";
        const showSubPrompt = !subOptions || subOptions.showPrompt !== false;
        return `
          <div style="margin: 10px 0;">
            ${showSubPrompt ? `<div><strong>(${sub.label})</strong> <strong>(${sub.points} pts.)</strong> ${formatExamText(sub.prompt)}</div>` : ''}
            ${buildQuestionBodyHtml(sub, isSolutions, subOptions || null, sub.label)}
          </div>
        `;
      }).join("");
      bodyHtml = `${mainBodyHtml}<div>${subparts}</div>`;
    } else {
      bodyHtml = buildQuestionBodyHtml(q, isSolutions, options, null);
    }

    if (options && options.showPrompt === false) {
      return `
        <div class="paper-question">
          ${bodyHtml}
        </div>
      `;
    }

    let imageHtml = "";
    const imgSrc = q.image_url || q.image_path;
    const imgPos = (q.image_position || "bottom").toLowerCase();

    if (imgSrc) {
      const widthCm = Math.max(1.0, Math.min(18.0, parseFloat(q.image_width_cm) || 6.0));
      const captionHtml = q.image_caption ? `<div class="paper-q-image-caption">${escapeHtml(q.image_caption)}</div>` : "";
      imageHtml = `
        <div class="paper-q-image-block">
          <img src="${escapeHtml(imgSrc)}" alt="Figure" class="paper-q-image" style="max-width: ${widthCm}cm; max-height: 12cm;">
          ${captionHtml}
        </div>
      `;
    }

    if (imgSrc && (imgPos === "left" || imgPos === "right")) {
      const sideWidthCm = Math.min(9.0, Math.max(2.0, parseFloat(q.image_width_cm) || 6.0));
      const captionHtml = q.image_caption ? `<div class="paper-q-image-caption">${escapeHtml(q.image_caption)}</div>` : "";
      const sideImgHtml = `
        <div class="paper-q-image-block" style="width: ${sideWidthCm}cm; max-width: 48%; flex-shrink: 0; margin: 0; text-align: center;">
          <img src="${escapeHtml(imgSrc)}" alt="Figure" class="paper-q-image" style="max-width: 100%; max-height: 10cm;">
          ${captionHtml}
        </div>
      `;
      const textBlockHtml = `
        <div style="flex: 1; min-width: 0;">
          <strong>Question ${qNum}. (${q.points} pts.)</strong> ${formatExamText(q.prompt)}
        </div>
      `;

      const headerPromptHtml = imgPos === "right"
        ? `<div style="display: flex; gap: 14px; align-items: flex-start; margin-bottom: 8px;">${textBlockHtml}${sideImgHtml}</div>`
        : `<div style="display: flex; gap: 14px; align-items: flex-start; margin-bottom: 8px;">${sideImgHtml}${textBlockHtml}</div>`;

      return `
        <div class="paper-question">
          ${headerPromptHtml}
          ${bodyHtml}
        </div>
      `;
    } else if (imgSrc && imgPos === "top") {
      return `
        <div class="paper-question">
          <div class="paper-q-title" style="margin-bottom: 4px;">
            <strong>Question ${qNum}. (${q.points} pts.)</strong>
          </div>
          ${imageHtml}
          ${q.prompt ? `<div style="margin-bottom: 8px;">${formatExamText(q.prompt)}</div>` : ''}
          ${bodyHtml}
        </div>
      `;
    } else {
      // bottom (default)
      return `
        <div class="paper-question">
          <div class="paper-q-title">
            <strong>Question ${qNum}. (${q.points} pts.)</strong> ${formatExamText(q.prompt)}
          </div>
          ${imageHtml}
          ${bodyHtml}
        </div>
      `;
    }
  }

  function buildFooterHtml(meta, pageNum, totalPageCount) {
    if (meta.show_footer === false) return "";

    const ff = meta.footer_fields || {};
    const courseCode = ff.course_code !== false ? escapeHtml(meta.course_code || "") : "";
    const courseName = ff.course_name !== false ? escapeHtml(meta.course_name || "") : "";
    const courseCodeName = [courseCode, courseName].filter(Boolean).join(" ");
    const term = ff.term !== false ? escapeHtml(meta.term || "") : "";
    const examType = ff.exam_type !== false ? escapeHtml(meta.exam_type || "") : "";
    const bookletVer = ff.booklet_version === true ? escapeHtml(meta.booklet_version || "") : "";
    const date = ff.date === true ? escapeHtml(meta.date || "") : "";
    const instructors = ff.instructors === true ? escapeHtml(meta.instructors || "") : "";
    const showPageNum = ff.page_number !== false;

    const footerParts = [];
    if (courseCodeName) footerParts.push(courseCodeName);
    if (term) footerParts.push(term);
    if (examType) footerParts.push(examType);
    if (bookletVer) footerParts.push(`Booklet ${bookletVer}`);
    if (date) footerParts.push(date);
    if (instructors) footerParts.push(instructors);
    const footerLeft = footerParts.join(" / ");
    const footerRight = showPageNum ? `${pageNum}/${totalPageCount}` : "";
    const footerColor = escapeHtml(meta.footer_color || "#C9C9C9");

    return `
      <div class="paper-footer" style="color: ${footerColor};">
        <span>${footerLeft}</span>
        <span>${footerRight}</span>
      </div>
    `;
  }

  function collectOpticalMcqItems(questions) {
    const items = [];
    (questions || []).forEach(q => {
      if (q.type === "mcq") {
        items.push(q);
      } else if (q.type === "multipart") {
        if (q.main_type === "mcq") items.push(q);
        (q.subparts || []).forEach(sub => {
          if ((sub.type || "box") === "mcq") items.push(sub);
        });
      }
    });
    return items;
  }

  function buildOpticalSheetHtml(meta, questions, isSolutions) {
    const mcqItems = collectOpticalMcqItems(questions);
    const autoCount = meta.optical_auto_count !== false;
    const manualCount = Math.max(1, Math.min(100, parseInt(meta.optical_question_count) || 20));
    const totalQ = autoCount ? (mcqItems.length > 0 ? mcqItems.length : manualCount) : manualCount;
    const choiceCount = Math.max(4, Math.min(5, parseInt(meta.optical_choice_count) || 5));
    const includeId = meta.optical_include_id !== false;
    const letters = ["A", "B", "C", "D", "E"].slice(0, choiceCount);

    const courseCodeName = [escapeHtml(meta.course_code || ""), escapeHtml(meta.course_name || "")].filter(Boolean).join(" ");
    const termExam = [escapeHtml(meta.term || ""), escapeHtml(meta.exam_type || "")].filter(Boolean).join(" • ");

    let topGridHtml = "";
    if (includeId) {
      const idCols = 9;
      const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
      const idGridRows = digits.map(d => {
        const bubbles = Array.from({ length: idCols }, () => `<span class="paper-optical-bubble">${d}</span>`).join("");
        return `<div class="paper-optical-id-row">${bubbles}</div>`;
      }).join("");

      const bookletLetters = ["A", "B", "C", "D"];
      const bookletVal = (meta.booklet_version || "").trim().toUpperCase();
      const bookletBubbles = bookletLetters.map(b => {
        const isFilled = isSolutions && bookletVal === b;
        return `<span class="paper-optical-bubble${isFilled ? ' filled' : ''}">${b}</span>`;
      }).join("");

      topGridHtml = `
        <div class="paper-optical-top-grid">
          <div class="paper-optical-info-box">
            <div class="paper-optical-field"><strong>Name &amp; Surname:</strong></div>
            <div class="paper-optical-field"><strong>Student ID:</strong></div>
            <div class="paper-optical-field" style="display: flex; align-items: center; justify-content: space-between;">
              <strong>Booklet:</strong>
              <span class="paper-optical-bubbles">${bookletBubbles}</span>
            </div>
            <div class="paper-optical-field" style="min-height: 24px;"><strong>Signature:</strong></div>
          </div>
          <div class="paper-optical-id-box">
            <div class="paper-optical-id-title">STUDENT ID</div>
            <div class="paper-optical-id-grid">${idGridRows}</div>
          </div>
        </div>
      `;
    }

    const rowsPerCol = totalQ <= 20 ? 10 : (totalQ <= 45 ? 15 : 20);
    const colCount = Math.ceil(totalQ / rowsPerCol);
    const colsHtml = Array.from({ length: colCount }, (_, colIdx) => {
      const start = colIdx * rowsPerCol;
      const end = Math.min(totalQ, start + rowsPerCol);
      const rowsHtml = [];
      for (let i = start; i < end; i++) {
        const mcq = mcqItems[i];
        const bubblesHtml = letters.map((ltr, cIdx) => {
          const isFilled = !!(isSolutions && mcq && Array.isArray(mcq.choices) && mcq.choices[cIdx] && mcq.choices[cIdx].is_correct);
          return `<span class="paper-optical-bubble${isFilled ? ' filled' : ''}">${ltr}</span>`;
        }).join("");
        rowsHtml.push(`
          <div class="paper-optical-q-row">
            <span class="paper-optical-q-num">${i + 1}.</span>
            <span class="paper-optical-bubbles">${bubblesHtml}</span>
          </div>
        `);
      }
      return `<div class="paper-optical-col">${rowsHtml.join("")}</div>`;
    }).join("");

    return `
      <div class="paper-optical-sheet">
        <div class="paper-optical-header">
          <div class="paper-optical-title">OPTICAL ANSWER SHEET</div>
          <div class="paper-optical-meta">${[courseCodeName, termExam].filter(Boolean).join(" — ")}</div>
        </div>
        ${topGridHtml}
        <div class="paper-optical-answers-grid" style="grid-template-columns: repeat(${Math.min(colCount, 4)}, minmax(0, 1fr));">
          ${colsHtml}
        </div>
      </div>
    `;
  }

  // --- Real DOM Measurement for Pixel-Perfect A4 Pagination ---
  function measureExamElements(meta, questions, totalPts, isSolutions) {
    if (typeof document === "undefined" || !document.body) {
      return {
        header1H: 52,
        header2H: 15,
        qHeights: questions.map(() => 80)
      };
    }

    const testContainer = document.createElement("div");
    testContainer.className = "paper-page";
    testContainer.style.cssText = "position: absolute; left: -9999px; top: 0; width: 210mm; min-height: 0; height: auto; padding: 20mm 18mm 22mm 18mm; box-sizing: border-box; visibility: hidden; pointer-events: none; transform: none;";
    document.body.appendChild(testContainer);

    const pxToMm = 25.4 / 96;

    // Measure Page 1 Header
    const h1Div = document.createElement("div");
    h1Div.innerHTML = buildPage1HeaderHtml(meta, questions, totalPts);
    testContainer.appendChild(h1Div);
    const header1H = h1Div.getBoundingClientRect().height * pxToMm;
    testContainer.removeChild(h1Div);

    // Measure Page 2+ Header
    const h2Div = document.createElement("div");
    h2Div.innerHTML = buildSubsequentHeaderHtml(meta);
    testContainer.appendChild(h2Div);
    const header2H = h2Div.getBoundingClientRect().height * pxToMm;
    testContainer.removeChild(h2Div);

    // Measure Questions
    const qHeights = questions.map((q, idx) => {
      const qDiv = document.createElement("div");
      qDiv.innerHTML = buildSingleQuestionHtml(q, idx + 1, isSolutions);
      testContainer.appendChild(qDiv);
      if (window.renderMathInElement) {
        try {
          renderMathInElement(qDiv, {
            delimiters: [
              { left: "$$", right: "$$", display: true },
              { left: "$", right: "$", display: false },
              { left: "\\(", right: "\\)", display: false },
              { left: "\\[", right: "\\]", display: true }
            ],
            throwOnError: false
          });
        } catch (_) {}
      }
      const qEl = qDiv.firstElementChild || qDiv;
      const h = (qEl.getBoundingClientRect().height + 16) * pxToMm;
      testContainer.removeChild(qDiv);
      return h;
    });

    document.body.removeChild(testContainer);

    return { header1H, header2H, qHeights };
  }

  // --- Measure a Single Question Variant Height (mm) ---
  function measureQuestionVariantMm(q, qNum, isSolutions, options) {
    if (typeof document === "undefined" || !document.body) return 80;
    const testContainer = document.createElement("div");
    testContainer.className = "paper-page";
    testContainer.style.cssText = "position: absolute; left: -9999px; top: 0; width: 210mm; min-height: 0; height: auto; padding: 20mm 18mm 22mm 18mm; box-sizing: border-box; visibility: hidden; pointer-events: none; transform: none;";
    testContainer.innerHTML = buildSingleQuestionHtml(q, qNum, isSolutions, options);
    document.body.appendChild(testContainer);
    if (window.renderMathInElement) {
      try {
        renderMathInElement(testContainer, {
          delimiters: [
            { left: "$$", right: "$$", display: true },
            { left: "$", right: "$", display: false },
            { left: "\\(", right: "\\)", display: false },
            { left: "\\[", right: "\\]", display: true }
          ],
          throwOnError: false
        });
      } catch (_) {}
    }
    const qEl = testContainer.firstElementChild || testContainer;
    const h = (qEl.getBoundingClientRect().height + 16) * (25.4 / 96);
    document.body.removeChild(testContainer);
    return h;
  }

  // --- Helper to Build Authentic Paper Pages Fragment ---
  function buildExamPaperFragment(targetExamData, isSolutions) {
    const fragment = document.createDocumentFragment();
    const meta = (targetExamData && targetExamData.metadata) || {};
    const questions = (targetExamData && targetExamData.questions) || [];

    questions.forEach(q => {
      if (q.type === "multipart" && Array.isArray(q.subparts) && q.subparts.length > 0) {
        q.points = q.subparts.reduce((sum, sp) => sum + (parseInt(sp.points) || 0), 0);
      }
    });
    const totalPts = questions.reduce((acc, q) => acc + (parseInt(q.points) || 0), 0);

    // Measure actual rendered DOM heights with zero guessing
    const { header1H, header2H, qHeights } = measureExamElements(meta, questions, totalPts, isSolutions);

    // Usable A4 height with safety margin above footer (297mm - 20mm top - 22mm bottom - 9mm margin = 246mm)
    const USABLE_PAGE_HEIGHT_MM = 246;
    const pages = [];
    let currentPage = [];
    let currentUsedHeightMm = header1H;

    const flushPage = () => {
      if (currentPage.length > 0) {
        pages.push([...currentPage]);
        currentPage = [];
        currentUsedHeightMm = header2H;
      }
    };

    const paginateSolutionSequence = (solText, makeSolOptions, measureSolOptions) => {
      if (!solText) return;
      const solLines = solText.split("\n");
      let lineCursor = 0;
      let isCont = false;

      while (lineCursor < solLines.length) {
        const availH = USABLE_PAGE_HEIGHT_MM - currentUsedHeightMm;
        let lo = 1;
        let hi = solLines.length - lineCursor;
        let best = 0;

        while (lo <= hi) {
          const mid = Math.floor((lo + hi) / 2);
          const slice = solLines.slice(lineCursor, lineCursor + mid).join("\n");
          const h = measureSolOptions(slice, isCont);
          if (h <= availH) {
            best = mid;
            lo = mid + 1;
          } else {
            hi = mid - 1;
          }
        }

        if (best === 0) {
          if (currentPage.length > 0) {
            flushPage();
            continue;
          }
          best = 1;
        }

        const slice = solLines.slice(lineCursor, lineCursor + best).join("\n");
        const h = measureSolOptions(slice, isCont);
        const { qIdx, options } = makeSolOptions(slice, isCont);
        currentPage.push({ question: questions[qIdx], index: qIdx, options });
        currentUsedHeightMm += h;
        lineCursor += best;
        isCont = true;

        if (lineCursor < solLines.length) {
          flushPage();
        }
      }
    };

    const paginateCodeSequence = (codeSnippet, solText, makeOptions, measureOptions, makeSolOnlyOptions, measureSolOnlyOptions) => {
      const codeLines = (codeSnippet || "").split("\n");
      const firstTwoLines = codeLines.slice(0, Math.min(2, codeLines.length)).join("\n");
      const minStartH = measureOptions(true, firstTwoLines, false, null);

      if (currentPage.length > 0 && (currentUsedHeightMm + minStartH > USABLE_PAGE_HEIGHT_MM)) {
        flushPage();
      }

      let lineCursor = 0;
      let firstChunkPlaced = false;
      let boxPlaced = false;

      while (lineCursor < codeLines.length || !boxPlaced) {
        const availH = USABLE_PAGE_HEIGHT_MM - currentUsedHeightMm;

        if (lineCursor < codeLines.length) {
          let lo = 1;
          let hi = codeLines.length - lineCursor;
          let best = 0;

          while (lo <= hi) {
            const mid = Math.floor((lo + hi) / 2);
            const slice = codeLines.slice(lineCursor, lineCursor + mid).join("\n");
            const h = measureOptions(!firstChunkPlaced, slice, false, null);
            if (h <= availH) {
              best = mid;
              lo = mid + 1;
            } else {
              hi = mid - 1;
            }
          }

          if (best === 0) {
            if (currentPage.length > 0) {
              flushPage();
              continue;
            }
            best = 1;
          }

          const slice = codeLines.slice(lineCursor, lineCursor + best).join("\n");
          const isLastCodeChunk = (lineCursor + best >= codeLines.length);

          if (isLastCodeChunk) {
            const hWithBox = measureOptions(!firstChunkPlaced, slice, true, undefined);
            if (hWithBox <= availH) {
              const { qIdx, options } = makeOptions(!firstChunkPlaced, slice, true, undefined);
              currentPage.push({ question: questions[qIdx], index: qIdx, options });
              currentUsedHeightMm += hWithBox;
              lineCursor += best;
              firstChunkPlaced = true;
              boxPlaced = true;
            } else {
              const hWithEmptyBox = measureOptions(!firstChunkPlaced, slice, true, null);
              if (isSolutions && solText && hWithEmptyBox <= availH) {
                const { qIdx, options } = makeOptions(!firstChunkPlaced, slice, true, null);
                currentPage.push({ question: questions[qIdx], index: qIdx, options });
                currentUsedHeightMm += hWithEmptyBox;
                lineCursor += best;
                firstChunkPlaced = true;
                boxPlaced = true;
                flushPage();
                paginateSolutionSequence(solText, makeSolOnlyOptions, measureSolOnlyOptions);
              } else {
                const { qIdx, options } = makeOptions(!firstChunkPlaced, slice, false, null);
                currentPage.push({ question: questions[qIdx], index: qIdx, options });
                lineCursor += best;
                firstChunkPlaced = true;
                flushPage();
              }
            }
          } else {
            const { qIdx, options } = makeOptions(!firstChunkPlaced, slice, false, null);
            currentPage.push({ question: questions[qIdx], index: qIdx, options });
            lineCursor += best;
            firstChunkPlaced = true;
            flushPage();
          }
        } else {
          const hBox = measureOptions(false, null, true, undefined);
          if (currentPage.length > 0 && (currentUsedHeightMm + hBox > USABLE_PAGE_HEIGHT_MM)) {
            flushPage();
          }
          const availForBox = USABLE_PAGE_HEIGHT_MM - currentUsedHeightMm;
          if (hBox <= availForBox || !isSolutions || !solText) {
            const { qIdx, options } = makeOptions(false, null, true, undefined);
            currentPage.push({ question: questions[qIdx], index: qIdx, options });
            currentUsedHeightMm += hBox;
            boxPlaced = true;
          } else {
            const hEmptyBox = measureOptions(false, null, true, null);
            if (hEmptyBox <= availForBox) {
              const { qIdx, options } = makeOptions(false, null, true, null);
              currentPage.push({ question: questions[qIdx], index: qIdx, options });
              currentUsedHeightMm += hEmptyBox;
              flushPage();
            }
            paginateSolutionSequence(solText, makeSolOnlyOptions, measureSolOnlyOptions);
            boxPlaced = true;
          }
        }
      }
    };

    questions.forEach((q, idx) => {
      const qHeight = qHeights[idx] || 75;
      const isFirstOnPage = (currentPage.length === 0);

      if (q.type === "code" && (currentUsedHeightMm + qHeight > USABLE_PAGE_HEIGHT_MM)) {
        paginateCodeSequence(
          q.code_snippet,
          q.solution,
          (showPrompt, codeSlice, showBox, solutionSlice) => ({
            qIdx: idx,
            options: { showPrompt, codeSlice, showBox, solutionSlice }
          }),
          (showPrompt, codeSlice, showBox, solutionSlice) => measureQuestionVariantMm(q, idx + 1, isSolutions, {
            showPrompt,
            codeSlice,
            showBox,
            solutionSlice
          }),
          (solSlice, isCont) => ({
            qIdx: idx,
            options: { showPrompt: false, solutionOnly: true, solutionSlice: solSlice, isSolContinuation: isCont }
          }),
          (solSlice, isCont) => measureQuestionVariantMm(q, idx + 1, isSolutions, {
            showPrompt: false,
            solutionOnly: true,
            solutionSlice: solSlice,
            isSolContinuation: isCont
          })
        );
      } else if (q.type === "multipart" && Array.isArray(q.subparts) && q.subparts.length > 0 && (currentUsedHeightMm + qHeight > USABLE_PAGE_HEIGHT_MM)) {
        let parentPromptPlaced = false;
        const mainType = q.main_type || "none";

        if (mainType === "code") {
          const mainFullOpts = { showPrompt: true, showMainBody: true, mainOptions: null, subIndices: [] };
          const mainFullH = measureQuestionVariantMm(q, idx + 1, isSolutions, mainFullOpts);
          if (currentUsedHeightMm + mainFullH <= USABLE_PAGE_HEIGHT_MM) {
            currentPage.push({ question: q, index: idx, options: mainFullOpts });
            currentUsedHeightMm += mainFullH;
            parentPromptPlaced = true;
          } else {
            paginateCodeSequence(
              q.code_snippet,
              q.main_show_answer_box ? q.solution : "",
              (showPrompt, codeSlice, showBox, solutionSlice) => {
                parentPromptPlaced = true;
                return {
                  qIdx: idx,
                  options: {
                    showPrompt,
                    showMainBody: true,
                    mainOptions: { showPrompt, codeSlice, showBox, solutionSlice },
                    subIndices: []
                  }
                };
              },
              (showPrompt, codeSlice, showBox, solutionSlice) => measureQuestionVariantMm(q, idx + 1, isSolutions, {
                showPrompt,
                showMainBody: true,
                mainOptions: { showPrompt, codeSlice, showBox, solutionSlice },
                subIndices: []
              }),
              (solSlice, isCont) => ({
                qIdx: idx,
                options: {
                  showPrompt: false,
                  showMainBody: true,
                  mainOptions: { solutionOnly: true, solutionSlice: solSlice, isSolContinuation: isCont },
                  subIndices: []
                }
              }),
              (solSlice, isCont) => measureQuestionVariantMm(q, idx + 1, isSolutions, {
                showPrompt: false,
                showMainBody: true,
                mainOptions: { solutionOnly: true, solutionSlice: solSlice, isSolContinuation: isCont },
                subIndices: []
              })
            );
          }
        } else if (mainType !== "none") {
          const mainOpts = { showPrompt: true, showMainBody: true, mainOptions: null, subIndices: [] };
          const mainH = measureQuestionVariantMm(q, idx + 1, isSolutions, mainOpts);
          if (currentPage.length > 0 && (currentUsedHeightMm + mainH > USABLE_PAGE_HEIGHT_MM)) {
            flushPage();
          }
          currentPage.push({ question: q, index: idx, options: mainOpts });
          currentUsedHeightMm += mainH;
          parentPromptPlaced = true;
        }

        q.subparts.forEach((sub, sIdx) => {
          const subType = sub.type || "box";
          const buildSubOpts = (showParent, subOptions) => ({
            showPrompt: showParent,
            showMainBody: false,
            subIndices: [{ subIdx: sIdx, subOptions }]
          });

          if (subType === "code") {
            const fullSubOpts = buildSubOpts(!parentPromptPlaced, null);
            const fullSubH = measureQuestionVariantMm(q, idx + 1, isSolutions, fullSubOpts);

            if (currentUsedHeightMm + fullSubH <= USABLE_PAGE_HEIGHT_MM) {
              currentPage.push({ question: q, index: idx, options: fullSubOpts });
              currentUsedHeightMm += fullSubH;
              parentPromptPlaced = true;
            } else {
              paginateCodeSequence(
                sub.code_snippet,
                sub.solution,
                (showSubPrompt, codeSlice, showBox, solutionSlice) => {
                  const showParent = !parentPromptPlaced;
                  parentPromptPlaced = true;
                  return {
                    qIdx: idx,
                    options: buildSubOpts(showParent, { showPrompt: showSubPrompt, codeSlice, showBox, solutionSlice })
                  };
                },
                (showSubPrompt, codeSlice, showBox, solutionSlice) => measureQuestionVariantMm(
                  q,
                  idx + 1,
                  isSolutions,
                  buildSubOpts(!parentPromptPlaced, { showPrompt: showSubPrompt, codeSlice, showBox, solutionSlice })
                ),
                (solSlice, isCont) => ({
                  qIdx: idx,
                  options: buildSubOpts(false, { showPrompt: false, solutionOnly: true, solutionSlice: solSlice, isSolContinuation: isCont })
                }),
                (solSlice, isCont) => measureQuestionVariantMm(
                  q,
                  idx + 1,
                  isSolutions,
                  buildSubOpts(false, { showPrompt: false, solutionOnly: true, solutionSlice: solSlice, isSolContinuation: isCont })
                )
              );
            }
          } else {
            const subOpts = buildSubOpts(!parentPromptPlaced, null);
            const subH = measureQuestionVariantMm(q, idx + 1, isSolutions, subOpts);
            if (currentPage.length > 0 && (currentUsedHeightMm + subH > USABLE_PAGE_HEIGHT_MM)) {
              flushPage();
            }
            const availSubH = USABLE_PAGE_HEIGHT_MM - currentUsedHeightMm;
            if (subH > availSubH && isSolutions && sub.solution) {
              const subNoSolOpts = buildSubOpts(!parentPromptPlaced, { solutionSlice: null });
              const subNoSolH = measureQuestionVariantMm(q, idx + 1, isSolutions, subNoSolOpts);
              if (currentPage.length > 0 && (currentUsedHeightMm + subNoSolH > USABLE_PAGE_HEIGHT_MM)) {
                flushPage();
              }
              currentPage.push({ question: q, index: idx, options: buildSubOpts(!parentPromptPlaced, { solutionSlice: null }) });
              currentUsedHeightMm += subNoSolH;
              parentPromptPlaced = true;
              paginateSolutionSequence(
                sub.solution,
                (solSlice, isCont) => ({
                  qIdx: idx,
                  options: buildSubOpts(false, { showPrompt: false, solutionOnly: true, solutionSlice: solSlice, isSolContinuation: isCont })
                }),
                (solSlice, isCont) => measureQuestionVariantMm(
                  q,
                  idx + 1,
                  isSolutions,
                  buildSubOpts(false, { showPrompt: false, solutionOnly: true, solutionSlice: solSlice, isSolContinuation: isCont })
                )
              );
            } else {
              currentPage.push({ question: q, index: idx, options: subOpts });
              currentUsedHeightMm += subH;
              parentPromptPlaced = true;
            }
          }
        });
      } else {
        if (!isFirstOnPage && (currentUsedHeightMm + qHeight > USABLE_PAGE_HEIGHT_MM)) {
          flushPage();
        }

        const availH = USABLE_PAGE_HEIGHT_MM - currentUsedHeightMm;
        if (qHeight > availH && isSolutions && q.solution) {
          const qNoSolH = measureQuestionVariantMm(q, idx + 1, isSolutions, { solutionSlice: null });
          if (currentPage.length > 0 && (currentUsedHeightMm + qNoSolH > USABLE_PAGE_HEIGHT_MM)) {
            flushPage();
          }
          currentPage.push({ question: q, index: idx, options: { solutionSlice: null } });
          currentUsedHeightMm += qNoSolH;
          paginateSolutionSequence(
            q.solution,
            (solSlice, isCont) => ({
              qIdx: idx,
              options: { showPrompt: false, solutionOnly: true, solutionSlice: solSlice, isSolContinuation: isCont }
            }),
            (solSlice, isCont) => measureQuestionVariantMm(q, idx + 1, isSolutions, {
              showPrompt: false,
              solutionOnly: true,
              solutionSlice: solSlice,
              isSolContinuation: isCont
            })
          );
        } else {
          currentPage.push({ question: q, index: idx, options: null });
          currentUsedHeightMm += qHeight;
        }
      }

      // If user explicitly checked page_break_after or this is the last question
      if (q.page_break_after) {
        pages.push([...currentPage]);
        currentPage = [];
        currentUsedHeightMm = header2H;
      } else if (idx === questions.length - 1) {
        pages.push([...currentPage]);
        currentPage = [];
      }
    });

    if (meta.show_optical_sheet) {
      const opticalNewPage = meta.optical_new_page !== false;
      if (opticalNewPage) {
        flushPage();
        currentPage.push({ isOpticalSheet: true });
        pages.push([...currentPage]);
        currentPage = [];
      } else {
        const testDiv = document.createElement("div");
        testDiv.className = "paper-page";
        testDiv.style.cssText = "position: absolute; left: -9999px; top: 0; width: 210mm; min-height: 0; height: auto; padding: 20mm 18mm 22mm 18mm; box-sizing: border-box; visibility: hidden; pointer-events: none;";
        testDiv.innerHTML = buildOpticalSheetHtml(meta, questions, isSolutions);
        document.body.appendChild(testDiv);
        const optH = (testDiv.firstElementChild ? testDiv.firstElementChild.getBoundingClientRect().height + 12 : 120) * (25.4 / 96);
        document.body.removeChild(testDiv);

        if (currentPage.length > 0 && (currentUsedHeightMm + optH > USABLE_PAGE_HEIGHT_MM)) {
          flushPage();
        }
        currentPage.push({ isOpticalSheet: true });
        pages.push([...currentPage]);
        currentPage = [];
      }
    }

    if (pages.length === 0) {
      pages.push([]);
    }

    const totalPageCount = pages.length;

    pages.forEach((pageQuestions, pageIdx) => {
      const pageNum = pageIdx + 1;
      
      const wrapperDiv = document.createElement("div");
      wrapperDiv.className = "paper-page-wrapper";

      const pageDiv = document.createElement("div");
      pageDiv.className = "paper-page";

      const headerHtml = (pageNum === 1)
        ? buildPage1HeaderHtml(meta, questions, totalPts)
        : buildSubsequentHeaderHtml(meta);

      const questionsHtml = pageQuestions.map(item => {
        if (item.isOpticalSheet) {
          return buildOpticalSheetHtml(meta, questions, isSolutions);
        }
        return buildSingleQuestionHtml(item.question, item.index + 1, isSolutions, item.options || null);
      }).join("");

      const footerHtml = buildFooterHtml(meta, pageNum, totalPageCount);

      pageDiv.innerHTML = headerHtml + questionsHtml + footerHtml;
      wrapperDiv.appendChild(pageDiv);
      fragment.appendChild(wrapperDiv);
    });

    return fragment;
  }

  // --- Render Authentic Live Paper Preview (Simulated A4 with KaTeX) ---
  function renderLivePreview() {
    if (activeTab === "latex") {
      updateLatexSource();
      return;
    }

    paperPreviewTab.innerHTML = "";
    const frag = buildExamPaperFragment(examData, showSolutions);
    paperPreviewTab.appendChild(frag);

    // Render KaTeX Math Formulas inside the paper
    if (window.renderMathInElement) {
      renderMathInElement(paperPreviewTab, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "$", right: "$", display: false },
          { left: "\\(", right: "\\)", display: false },
          { left: "\\[", right: "\\]", display: true }
        ],
        throwOnError: false
      });
    }

    // Apply auto/manual zoom scaling after elements are populated
    requestAnimationFrame(() => {
      applyPaperZoom();
    });
  }

  // --- Direct & Clean Exam Printing Helper ---
  function printExamDirectly(examToPrint, isSol, filename) {
    const prevTitle = document.title;
    if (filename) document.title = filename;

    let printFrame = document.getElementById("examPrintFrame");
    if (!printFrame) {
      printFrame = document.createElement("iframe");
      printFrame.id = "examPrintFrame";
      printFrame.style.position = "fixed";
      printFrame.style.right = "0";
      printFrame.style.bottom = "0";
      printFrame.style.width = "0";
      printFrame.style.height = "0";
      printFrame.style.border = "0";
      document.body.appendChild(printFrame);
    }

    const frameDoc = printFrame.contentDocument || printFrame.contentWindow.document;
    frameDoc.open();
    frameDoc.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${escapeHtml(filename || 'Exam')}</title>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Outfit:wght@500;600;700;800&display=swap">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css">
  <link rel="stylesheet" href="css/style.css?v=38">
  <style>
    body { background: #ffffff !important; margin: 0; padding: 0; }
    #paperPrintContainer { display: block !important; width: 210mm !important; margin: 0 !important; padding: 0 !important; background: transparent !important; box-shadow: none !important; }
    .paper-page-wrapper { margin: 0 !important; }
    @page { size: A4 portrait; margin: 0; }
  </style>
</head>
<body>
  <div id="paperPrintContainer"></div>
  <script src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js"><\/script>
  <script src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/contrib/auto-render.min.js"><\/script>
</body>
</html>`);
    frameDoc.close();

    const targetDiv = frameDoc.getElementById("paperPrintContainer");
    const pagesFrag = buildExamPaperFragment(examToPrint, isSol);
    targetDiv.appendChild(pagesFrag);

    const executePrint = () => {
      if (printFrame.contentWindow && printFrame.contentWindow.renderMathInElement) {
        printFrame.contentWindow.renderMathInElement(targetDiv, {
          delimiters: [
            { left: "$$", right: "$$", display: true },
            { left: "$", right: "$", display: false },
            { left: "\\(", right: "\\)", display: false },
            { left: "\\[", right: "\\]", display: true }
          ],
          throwOnError: false
        });
      }
      setTimeout(() => {
        try {
          printFrame.contentWindow.focus();
          printFrame.contentWindow.print();
        } catch (err) {
          // Fallback to main window print if iframe is restricted
          console.warn("Iframe print fallback triggered:", err);
          window.print();
        }
        setTimeout(() => {
          document.title = prevTitle;
        }, 1500);
      }, 300);
    };

    if (frameDoc.readyState === "complete") {
      setTimeout(executePrint, 150);
    } else {
      printFrame.onload = () => setTimeout(executePrint, 150);
    }
  }

  // --- Combined Multi-Booklet Printing Helper ---
  function printCombinedExams(examList, filename) {
    const prevTitle = document.title;
    if (filename) document.title = filename;

    let printFrame = document.getElementById("examPrintFrame");
    if (!printFrame) {
      printFrame = document.createElement("iframe");
      printFrame.id = "examPrintFrame";
      printFrame.style.position = "fixed";
      printFrame.style.right = "0";
      printFrame.style.bottom = "0";
      printFrame.style.width = "0";
      printFrame.style.height = "0";
      printFrame.style.border = "0";
      document.body.appendChild(printFrame);
    }

    const frameDoc = printFrame.contentDocument || printFrame.contentWindow.document;
    frameDoc.open();
    frameDoc.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${escapeHtml(filename || 'Exams_Bundle')}</title>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Outfit:wght@500;600;700;800&display=swap">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css">
  <link rel="stylesheet" href="css/style.css?v=38">
  <style>
    body { background: #ffffff !important; margin: 0; padding: 0; }
    #paperPrintContainer { display: block !important; width: 210mm !important; margin: 0 !important; padding: 0 !important; background: transparent !important; box-shadow: none !important; }
    .paper-page-wrapper { margin: 0 !important; }
    @page { size: A4 portrait; margin: 0; }
  </style>
</head>
<body>
  <div id="paperPrintContainer"></div>
  <script src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js"><\/script>
  <script src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/contrib/auto-render.min.js"><\/script>
</body>
</html>`);
    frameDoc.close();

    const targetDiv = frameDoc.getElementById("paperPrintContainer");
    examList.forEach(({ exam, isSolution }) => {
      const frag = buildExamPaperFragment(exam, isSolution);
      targetDiv.appendChild(frag);
    });

    const executePrint = () => {
      if (printFrame.contentWindow && printFrame.contentWindow.renderMathInElement) {
        printFrame.contentWindow.renderMathInElement(targetDiv, {
          delimiters: [
            { left: "$$", right: "$$", display: true },
            { left: "$", right: "$", display: false },
            { left: "\\(", right: "\\)", display: false },
            { left: "\\[", right: "\\]", display: true }
          ],
          throwOnError: false
        });
      }
      setTimeout(() => {
        try {
          printFrame.contentWindow.focus();
          printFrame.contentWindow.print();
        } catch (err) {
          console.warn("Iframe print fallback triggered:", err);
          window.print();
        }
        setTimeout(() => {
          document.title = prevTitle;
        }, 1500);
      }, 300);
    };

    if (frameDoc.readyState === "complete") {
      setTimeout(executePrint, 150);
    } else {
      printFrame.onload = () => setTimeout(executePrint, 150);
    }
  }

  // --- Apply Responsive Auto-Fit & Zoom Scaling ---
  function applyPaperZoom() {
    if (!paperPreviewTab) return;

    const containerWidth = paperPreviewTab.clientWidth;
    if (containerWidth <= 0) return;

    // Standard A4 width in px (210mm = ~794px at standard 96 DPI)
    const naturalWidth = 794;

    if (zoomMode === "auto") {
      // 36px breathing margin for scrollbar and padding
      const availableWidth = Math.max(200, containerWidth - 36);
      currentScale = Math.min(1.0, availableWidth / naturalWidth);
      currentScale = Math.round(currentScale * 100) / 100;
      
      if (zoomOptAuto) {
        zoomOptAuto.textContent = `Sığdır (%${Math.round(currentScale * 100)})`;
      }
      if (zoomSelect) {
        zoomSelect.value = "auto";
        const customOpt = zoomSelect.querySelector("#zoomOptCustom");
        if (customOpt) customOpt.style.display = "none";
      }
    } else {
      currentScale = Math.round(currentScale * 100) / 100;
      if (zoomSelect) {
        const pct = Math.round(currentScale * 100);
        const targetVal = currentScale.toFixed(2);

        // Match against standard options
        let matched = false;
        for (let i = 0; i < zoomSelect.options.length; i++) {
          const opt = zoomSelect.options[i];
          if (opt.value !== "auto" && opt.id !== "zoomOptCustom") {
            if (Math.round(parseFloat(opt.value) * 100) === pct) {
              zoomSelect.value = opt.value;
              matched = true;
              break;
            }
          }
        }

        let customOpt = zoomSelect.querySelector("#zoomOptCustom");
        if (!matched) {
          if (!customOpt) {
            customOpt = document.createElement("option");
            customOpt.id = "zoomOptCustom";
            zoomSelect.appendChild(customOpt);
          }
          customOpt.value = targetVal;
          customOpt.textContent = `%${pct}`;
          customOpt.style.display = "";
          zoomSelect.value = targetVal;
        } else if (customOpt) {
          customOpt.style.display = "none";
        }
      }
    }

    const wrappers = paperPreviewTab.querySelectorAll(".paper-page-wrapper");
    const scaledWidth = Math.ceil(naturalWidth * currentScale);
    const pageMarginBottom = Math.max(28, Math.round(32 * currentScale));

    // Pass 1: Measure unscaled natural heights accurately
    const pageMeasurements = [];
    wrappers.forEach(wrapper => {
      const page = wrapper.querySelector(".paper-page");
      if (page) {
        page.style.transform = "none";
        const naturalHeight = Math.max(1123, page.scrollHeight, page.offsetHeight);
        pageMeasurements.push({ wrapper, page, naturalHeight });
      }
    });

    // Pass 2: Apply transform, wrapper sizing, and constant visual spacing
    pageMeasurements.forEach(({ wrapper, page, naturalHeight }) => {
      const scaledHeight = Math.ceil(naturalHeight * currentScale);
      page.style.transformOrigin = "top left";
      page.style.transform = `scale(${currentScale})`;
      wrapper.style.width = `${scaledWidth}px`;
      wrapper.style.height = `${scaledHeight}px`;
      wrapper.style.marginBottom = `${pageMarginBottom}px`;
    });
  }

  // --- Update LaTeX Source View ---
  function updateLatexSource() {
    const examCopy = JSON.parse(JSON.stringify(examData));
    examCopy.show_solutions = showSolutions;
    const generator = new ClientLatexGenerator(examCopy);
    const latex = generator.generate();
    latexCodeDisplay.textContent = latex;
  }

  // --- Copy LaTeX Code to Clipboard ---
  function copyLatexCode() {
    const examCopy = JSON.parse(JSON.stringify(examData));
    examCopy.show_solutions = showSolutions;
    const generator = new ClientLatexGenerator(examCopy);
    const latex = generator.generate();

    navigator.clipboard.writeText(latex).then(() => {
      btnCopyLatex.innerHTML = '<i class="fa-solid fa-check text-success"></i> Kopyalandı!';
      setTimeout(() => {
        btnCopyLatex.innerHTML = '<i class="fa-regular fa-copy"></i> Kopyala';
      }, 2000);
    });
  }

  // --- Download .tex File ---
  function downloadLatexFile() {
    collectMetadataFromInputs();
    const examCopy = JSON.parse(JSON.stringify(examData));
    examCopy.show_solutions = showSolutions;
    const generator = new ClientLatexGenerator(examCopy);
    const latex = generator.generate();

    const courseCode = (examData.metadata.course_code || 'Exam').replace(/\s+/g, '_');
    const booklet = examData.metadata.booklet_version || 'A';
    const solSuffix = showSolutions ? '_Solutions' : '';
    const filename = `${courseCode}_Version_${booklet}${solSuffix}.tex`;

    const blob = new Blob([latex], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  // --- Export JSON Project ---
  function exportProjectJson() {
    collectMetadataFromInputs();
    const jsonStr = JSON.stringify(examData, null, 2);
    const filename = getExamExportFilename(examData.metadata, "json");

    const blob = new Blob([jsonStr], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  // --- Import JSON Project ---
  function importProjectJson(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target.result);
        if (imported && (imported.questions || Array.isArray(imported))) {
          // If metadata is present in imported JSON, merge into examData.metadata
          if (imported.metadata && typeof imported.metadata === "object") {
            examData.metadata = Object.assign({}, BLANK_EXAM_TEMPLATE.metadata, imported.metadata);
          }
          if (Array.isArray(imported.questions)) {
            examData.questions = imported.questions;
          } else if (Array.isArray(imported)) {
            examData.questions = imported;
          }

          // Update dropdown to display loaded project name
          if (presetSelect) {
            let customOpt = presetSelect.querySelector('option[value="custom_loaded"]');
            if (!customOpt) {
              customOpt = document.createElement("option");
              customOpt.value = "custom_loaded";
              presetSelect.appendChild(customOpt);
            }
            customOpt.textContent = `📁 ${file.name}`;
            presetSelect.value = "custom_loaded";
          }

          syncMetadataInputs();
          renderQuestionCards();
          updateTotalScore();
          renderLivePreview();
          if (window.confetti) confetti();
        } else {
          alert("Geçersiz sınav JSON formatı.");
        }
      } catch (err) {
        alert("JSON dosyası okunurken hata oluştu: " + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  // --- Randomizer Execution ---
  function handleRandomizeExecution() {
    const verNames = (document.getElementById("randVersionNames").value || "A, B")
      .split(",")
      .map(v => v.trim())
      .filter(v => v.length > 0);
    const shuffleQ = document.getElementById("randShuffleQ").checked;
    const shuffleMCQ = document.getElementById("randShuffleMCQ").checked;

    randomizerResultsList.innerHTML = "";
    randomizerResultsArea.style.display = "block";
    lastGeneratedBooklets = [];

    const baseCourseCode = (examData.metadata.course_code || "Sinav").replace(/\s+/g, "_");

    verNames.forEach((ver, verIdx) => {
      const verExam = JSON.parse(JSON.stringify(examData));
      verExam.metadata.booklet_version = ver;

      if (shuffleQ && verExam.questions.length > 1 && verIdx > 0) {
        verExam.questions.sort(() => Math.random() - 0.5);
      }

      if (shuffleMCQ) {
        verExam.questions.forEach(q => {
          if (q.type === "mcq" && q.choices && q.choices.length > 1 && verIdx > 0) {
            q.choices.sort(() => Math.random() - 0.5);
          }
        });
      }

      // Generate Student Exam Copy & LaTeX
      const stuExam = JSON.parse(JSON.stringify(verExam));
      stuExam.show_solutions = false;
      const stuTex = new ClientLatexGenerator(stuExam).generate();

      // Generate Solution Exam Copy & LaTeX
      const solExam = JSON.parse(JSON.stringify(verExam));
      solExam.show_solutions = true;
      const solTex = new ClientLatexGenerator(solExam).generate();

      lastGeneratedBooklets.push({
        ver,
        stuExam,
        solExam,
        stuTex,
        solTex
      });

      const totalPts = verExam.questions.reduce((sum, q) => sum + (Number(q.points) || 0), 0);

      const item = document.createElement("div");
      item.style.cssText = "background: var(--bg-subtle); padding: 0.85rem 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-color); display: flex; flex-direction: column; gap: 0.65rem;";
      item.innerHTML = `
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <div style="display: flex; align-items: center; gap: 0.6rem;">
            <span class="badge-version" style="font-size: 0.95rem; font-weight: 700; width: 28px; height: 28px; display: inline-flex; align-items: center; justify-content: center; background: var(--itu-gold); color: #000; border-radius: 4px;">${escapeHtml(ver)}</span>
            <div>
              <div style="font-weight: 700; font-size: 0.9rem; color: var(--text-color);">Kitapçık ${escapeHtml(ver)}</div>
              <div style="font-size: 0.75rem; color: var(--text-muted);">${verExam.questions.length} Soru • Toplam ${totalPts} Puan</div>
            </div>
          </div>
          <button type="button" class="btn btn-sm btn-load-to-editor" style="font-size: 0.75rem; padding: 0.25rem 0.6rem;" title="Bu kitapçık varyasyonunu ana düzenleyiciye yükle">
            <i class="fa-solid fa-pen-to-square"></i> Editörde Aç
          </button>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.6rem; padding-top: 0.45rem; border-top: 1px solid var(--border-color);">
          <!-- Student exam section -->
          <div style="display: flex; flex-direction: column; gap: 0.35rem;">
            <span style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: var(--text-muted);"><i class="fa-solid fa-graduation-cap"></i> Sınav Kağıdı</span>
            <div style="display: flex; gap: 0.35rem;">
              <button type="button" class="btn btn-sm btn-primary btn-print-pdf-stu" style="flex: 1; justify-content: center; font-size: 0.75rem; padding: 0.3rem 0.5rem;" title="Kitapçık ${escapeHtml(ver)} sınav kağıdını PDF olarak indir / yazdır">
                <i class="fa-solid fa-file-pdf"></i> PDF İndir
              </button>
              <button type="button" class="btn btn-sm btn-download-tex-stu" style="font-size: 0.75rem; padding: 0.3rem 0.5rem;" title="Kitapçık ${escapeHtml(ver)} LaTeX (.tex) kaynak dosyasını indir">
                <i class="fa-solid fa-file-code"></i> .tex
              </button>
            </div>
          </div>

          <!-- Solution key section -->
          <div style="display: flex; flex-direction: column; gap: 0.35rem;">
            <span style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: #0284c7;"><i class="fa-solid fa-key"></i> Çözüm Anahtarı</span>
            <div style="display: flex; gap: 0.35rem;">
              <button type="button" class="btn btn-sm btn-print-pdf-sol" style="flex: 1; justify-content: center; font-size: 0.75rem; padding: 0.3rem 0.5rem; background: #0284c7; color: #fff; border-color: #0284c7;" title="Kitapçık ${escapeHtml(ver)} çözüm anahtarını PDF olarak indir / yazdır">
                <i class="fa-solid fa-file-pdf"></i> PDF İndir
              </button>
              <button type="button" class="btn btn-sm btn-download-tex-sol" style="font-size: 0.75rem; padding: 0.3rem 0.5rem;" title="Kitapçık ${escapeHtml(ver)} çözüm anahtarı LaTeX (.tex) kaynak dosyasını indir">
                <i class="fa-solid fa-file-code"></i> .tex
              </button>
            </div>
          </div>
        </div>
      `;

      // Event handlers
      item.querySelector(".btn-load-to-editor").addEventListener("click", () => {
        examData = JSON.parse(JSON.stringify(stuExam));
        syncMetadataInputs();
        renderQuestionCards();
        updateTotalScore();
        renderLivePreview();
        randomizerModal.classList.remove("is-open");
        if (window.confetti) confetti();
      });

      item.querySelector(".btn-print-pdf-stu").addEventListener("click", () => {
        printExamDirectly(stuExam, false, `${baseCourseCode}_Kitapcik_${ver}`);
      });

      item.querySelector(".btn-download-tex-stu").addEventListener("click", () => {
        downloadStringAsFile(stuTex, `${baseCourseCode}_Kitapcik_${ver}.tex`);
      });

      item.querySelector(".btn-print-pdf-sol").addEventListener("click", () => {
        printExamDirectly(solExam, true, `${baseCourseCode}_Kitapcik_${ver}_Cozumler`);
      });

      item.querySelector(".btn-download-tex-sol").addEventListener("click", () => {
        downloadStringAsFile(solTex, `${baseCourseCode}_Kitapcik_${ver}_Cozumler.tex`);
      });

      randomizerResultsList.appendChild(item);
    });

    if (window.confetti) confetti();
  }

  function downloadStringAsFile(content, filename) {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  // --- Utility: Format Choice Label ---
  function formatChoiceLabel(idx, format = "(A)") {
    if (typeof window !== "undefined" && typeof window.formatChoiceLabel === "function") {
      return window.formatChoiceLabel(idx, format);
    }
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

  // --- Utility: HTML Escape ---
  function escapeHtml(str) {
    if (!str) return "";
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // --- Utility: Preserve Newlines & Blank Lines in Exam Text ---
  function formatExamText(str) {
    if (!str) return "";
    return `<span class="paper-prewrap">${escapeHtml(str)}</span>`;
  }

  // --- Auto-Clear Known Dummy Fillers on Focus / Click ---
  const KNOWN_FILLERS = [
    "Buraya LaTeX formülleri ($x^2$, \\int) içeren soru metnini girin.",
    "Buraya LaTeX formülleri ($x^2$, \\int) içeren soru metnini girin.",
    "Buraya LaTeX formülleri ($x^2$, \\\\int) içeren soru metnini girin.",
    "Şık A açıklaması",
    "Şık B açıklaması",
    "Şık C açıklaması",
    "Şık D açıklaması",
    "Yeni şık açıklaması",
    "Birinci önerme ifadesi.",
    "İkinci önerme ifadesi.",
    "Alt soru (a) metni...",
    "Alt soru (b) metni...",
    "Alt soru metni...",
    "Model çözüm veya puanlama kriteri.",
    "Çözüm veya puanlama kriteri.",
    "def algorithm(n):\n    # Python kodu\n    return n * 2",
    "def algorithm(n):\n  # Python kodu\n  return n * 2"
  ];

  function clearIfFiller(el) {
    if (!el || (el.tagName !== "INPUT" && el.tagName !== "TEXTAREA")) return;
    const val = el.value.trim();
    if (!val) return;
    if (KNOWN_FILLERS.some(f => f.trim() === val)) {
      el.value = "";
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }

  document.addEventListener("focusin", (e) => clearIfFiller(e.target));
  document.addEventListener("click", (e) => clearIfFiller(e.target));

  // Start Application
  init();
});
