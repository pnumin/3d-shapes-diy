(() => {
  "use strict";

  const SHAPES = [
    {
      id: "hex-pyramid",
      name: "육각뿔",
      en: "Hexagonal Pyramid",
      category: "pyramid",
      categoryLabel: "뿔 도형",
      baseShape: "육각형 (1개)",
      sideShape: "삼각형 (6개)",
      faceCount: "7개",
      feature: "초록색 별 모양 전개도",
      summary: "정육각형 밑면 1개와 이등변삼각형 옆면 6개가 별 모양으로 펼쳐져 있다가 끈을 당기면 한 점에서 만나 뿔이 됩니다.",
      stages: [
        { label: "평면 전개도", img: "./assets/captures/frame_00.2s.jpg", caption: "평면 상태: 별 모양 육각뿔 전개도 (0.2초)" },
        { label: "변신 과정", img: "./assets/captures/frame_01.0s.jpg", caption: "변신 과정: 노란 끈을 당겨 모이는 모습 (1초)" },
        { label: "입체 완성", img: "./assets/captures/frame_20.0s.jpg", caption: "입체 완성: 뾰족한 육각뿔 완성 (20초)" }
      ],
      details: [
        "밑면: 정육각형 1개 / 옆면: 이등변삼각형 6개 (총 7면)",
        "가장자리 구멍을 따라 꿴 끈을 위로 당기면 모든 옆면이 동시에 일어납니다.",
        "초록색 색지로 제작되어 전개도와 입체의 대비가 선명합니다."
      ]
    },
    {
      id: "hex-prism",
      name: "육각기둥",
      en: "Hexagonal Prism",
      category: "prism",
      categoryLabel: "기둥 도형",
      baseShape: "육각형 (2개)",
      sideShape: "직사각형 (6개)",
      faceCount: "8개",
      feature: "노란색 뚜껑·옆면 구조",
      summary: "위·아래 두 개의 육각형 밑면과 6개의 직사각형 옆면이 끈을 통해 기둥 형태로 맞물립니다.",
      stages: [
        { label: "펼쳐진 상태", img: "./assets/captures/frame_03.0s.jpg", caption: "펼쳐진 상태: 육각기둥 구조 확인 (3초)" },
        { label: "입체 완성", img: "./assets/captures/frame_02.0s.jpg", caption: "입체 완성: 끈으로 고정된 육각기둥 (2초)" }
      ],
      details: [
        "밑면: 육각형 2개 / 옆면: 직사각형 6개 (총 8면)",
        "육각뿔과 밑면 모양은 같지만, 위쪽이 뾰족하지 않고 평행한 밑면이 하나 더 있는 기둥입니다.",
        "노란색 종이와 노란·흰 줄무늬 끈으로 제작되었습니다."
      ]
    },
    {
      id: "rect-prism",
      name: "직육면체",
      en: "Rectangular Prism",
      category: "prism",
      categoryLabel: "기둥 도형",
      baseShape: "사각형 (2개)",
      sideShape: "직사각형 (4개)",
      faceCount: "6개",
      feature: "연두색 십자(+)형 전개도",
      summary: "흰 도화지 위에 고정된 십자(+)형 전개도의 아래쪽 두 끈을 당기면 상자 모양 직육면체가 됩니다.",
      stages: [
        { label: "평면 전개도", img: "./assets/captures/frame_04.0s.jpg", caption: "평면 상태: 십자형 직육면체 전개도 (4초)" },
        { label: "변신 과정", img: "./assets/captures/frame_05.0s.jpg", caption: "변신 과정: 끈을 당겨 접혀 올라오는 중 (5초)" },
        { label: "입체 완성", img: "./assets/captures/frame_06.0s.jpg", caption: "입체 완성: 상자 모양 직육면체 완성 (6초)" }
      ],
      details: [
        "밑면: 사각형 2개 / 옆면: 직사각형 4개 (총 6면)",
        "일상에서 가장 자주 보는 상자 모양으로 아이들이 친숙하게 접근할 수 있습니다.",
        "두 가닥의 흰 끈을 아래로 당겨 손쉽게 접고 펼 수 있습니다."
      ]
    },
    {
      id: "tetrahedron",
      name: "삼각뿔 (정사면체)",
      en: "Tetrahedron",
      category: "pyramid",
      categoryLabel: "뿔 도형",
      baseShape: "삼각형 (1개)",
      sideShape: "삼각형 (3개)",
      faceCount: "4개",
      feature: "연보라색 PULL 라벨 적용",
      summary: "4개의 삼각형으로 이루어진 전개도에서 'PULL' 라벨이 달린 끈을 당기면 가장 단순한 다면체가 됩니다.",
      stages: [
        { label: "평면 전개도", img: "./assets/captures/frame_07.0s.jpg", caption: "평면 상태: 삼각뿔 전개도와 PULL 끈 (7초)" },
        { label: "입체 완성", img: "./assets/captures/frame_08.0s.jpg", caption: "입체 완성: 순식간에 만들어진 삼각뿔 (8초)" }
      ],
      details: [
        "밑면: 삼각형 1개 / 옆면: 삼각형 3개 (총 4면)",
        "입체도형을 이루는 최소 면의 수(4개)를 가진 다면체입니다.",
        "아래쪽 'PULL' 손잡이 덕분에 아이가 당기는 방향을 직관적으로 이해합니다."
      ]
    },
    {
      id: "cube",
      name: "정육면체",
      en: "Cube",
      category: "prism",
      categoryLabel: "기둥 도형",
      baseShape: "정사각형 (2개)",
      sideShape: "정사각형 (4개)",
      faceCount: "6개",
      feature: "연보라색 계단형 전개도",
      summary: "합동인 정사각형 6개가 계단 모양으로 배치된 전개도가 끈을 당기면 순서대로 접혀 정육면체가 됩니다.",
      stages: [
        { label: "평면 전개도", img: "./assets/captures/frame_09.0s.jpg", caption: "평면 상태: 계단형 정육면체 전개도 (9초)" },
        { label: "변신 과정", img: "./assets/captures/frame_10.0s.jpg", caption: "변신 과정: 계단형 면이 접히는 모습 (10초)" },
        { label: "입체 완성", img: "./assets/captures/frame_11.0s.jpg", caption: "입체 완성: 정육면체 완성 (11초)" }
      ],
      details: [
        "모든 면이 합동인 정사각형 6개로 이루어져 있습니다.",
        "십자형 외에 계단형 전개도로도 정육면체가 완성됨을 보여줍니다.",
        "주사위 모양을 떠올리며 면의 개수와 마주 보는 면을 찾아볼 수 있습니다."
      ]
    },
    {
      id: "cylinder",
      name: "원기둥",
      en: "Cylinder",
      category: "solid",
      categoryLabel: "회전체",
      baseShape: "원 (2개)",
      sideShape: "굽은 직사각형 (1개)",
      faceCount: "3개",
      feature: "자주색 곡면 말림 구조",
      summary: "직사각형 옆면과 위·아래 원형 밑면이 줄무늬 끈을 당기면서 둥글게 말려 원기둥을 이룹니다.",
      stages: [
        { label: "평면 전개도", img: "./assets/captures/frame_14.0s.jpg", caption: "평면 상태: 직사각형+원 2개 전개도 (14초)" },
        { label: "변신 과정", img: "./assets/captures/frame_13.0s.jpg", caption: "변신 과정: 옆면이 둥글게 말리는 중 (13초)" },
        { label: "입체 완성", img: "./assets/captures/frame_15.0s.jpg", caption: "입체 완성: 자주색 원기둥 완성 (15초)" }
      ],
      details: [
        "밑면: 원 2개 / 옆면: 펼치면 직사각형이 되는 굽은 면 1개 (총 3면)",
        "각기둥과 달리 둥근 곡면이 있는 회전체 구조를 직접 체감할 수 있습니다.",
        "구멍에 꿴 빨강·흰 줄무늬 끈이 가장자리를 단단히 고정합니다."
      ]
    }
  ];

  const HERO_STEPS = [
    { label: "끈 꿰기 준비", img: "./assets/captures/frame_18.0s.jpg", alt: "육각뿔 전개도 구멍에 끈 꿰기" },
    { label: "평면 전개도", img: "./assets/captures/frame_19.0s.jpg", alt: "펼쳐진 육각뿔 평면 전개도" },
    { label: "입체 완성", img: "./assets/captures/frame_20.0s.jpg", alt: "끈을 당겨 완성된 육각뿔" }
  ];

  const QUIZ_DATA = [
    {
      img: "./assets/captures/frame_00.2s.jpg",
      question: "정육각형 가운데에 삼각형 6개가 별 모양으로 붙어 있는 이 전개도를 당기면?",
      options: ["육각뿔", "육각기둥", "정육면체", "원기둥"],
      answer: "육각뿔",
      explain: "삼각형 옆면 6개가 한 꼭짓점에서 만나 뾰족한 '육각뿔'이 됩니다!"
    },
    {
      img: "./assets/captures/frame_04.0s.jpg",
      question: "십자(+) 모양으로 펼쳐진 연두색 전개도의 끈을 당기면 어떤 도형이 될까요?",
      options: ["삼각뿔", "직육면체", "육각뿔", "원기둥"],
      answer: "직육면체",
      explain: "사각형 면 6개가 접혀 올라오면서 상자 모양의 '직육면체'가 됩니다!"
    },
    {
      img: "./assets/captures/frame_09.0s.jpg",
      question: "정사각형 6개가 계단 모양으로 이어진 이 전개도를 당기면?",
      options: ["육각기둥", "삼각뿔", "정육면체", "원기둥"],
      answer: "정육면체",
      explain: "크기가 같은 정사각형 6개가 만나 주사위 모양 '정육면체'가 됩니다!"
    },
    {
      img: "./assets/captures/frame_14.0s.jpg",
      question: "직사각형 위아래에 동그란 원 2개가 붙어 있는 이 전개도를 당기면?",
      options: ["육각뿔", "직육면체", "삼각뿔", "원기둥"],
      answer: "원기둥",
      explain: "직사각형 옆면이 둥글게 말려 위아래 원과 만나 '원기둥'이 됩니다!"
    }
  ];

  // 1. Theme Toggle
  const themeToggle = document.getElementById("themeToggle");
  const savedTheme = localStorage.getItem("edu1130-theme") || "light";
  applyTheme(savedTheme);

  themeToggle.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem("edu1130-theme", next);
  });

  function applyTheme(theme) {
    if (theme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
      themeToggle.textContent = "☀️ 라이트";
    } else {
      document.documentElement.removeAttribute("data-theme");
      themeToggle.textContent = "🌙 다크";
    }
  }

  // 2. Hero Showcase Controls
  const heroPreviewImg = document.getElementById("heroPreviewImg");
  const heroStageLabel = document.getElementById("heroStageLabel");
  const heroStepBtns = document.querySelectorAll("[data-hero-step]");

  heroStepBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.heroStep);
      const step = HERO_STEPS[idx];
      if (!step) return;
      heroPreviewImg.src = step.img;
      heroPreviewImg.alt = step.alt;
      heroStageLabel.textContent = step.label;
      heroStepBtns.forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  // 3. DIY Checklist
  const checklistBoxes = document.querySelectorAll('#checklistItems input[type="checkbox"]');
  const checklistProgress = document.getElementById("checklistProgress");

  function updateChecklistProgress() {
    const checked = Array.from(checklistBoxes).filter((box) => box.checked).length;
    checklistProgress.textContent = `${checked} / ${checklistBoxes.length} 준비 완료`;
  }

  checklistBoxes.forEach((box) => box.addEventListener("change", updateChecklistProgress));

  // 4. Shapes Explorer
  const shapesGrid = document.getElementById("shapesGrid");
  const filterBtns = document.querySelectorAll(".filter-btn");
  let currentFilter = "all";

  function renderShapes() {
    const filtered = currentFilter === "all" ? SHAPES : SHAPES.filter((s) => s.category === currentFilter);
    shapesGrid.innerHTML = "";

    filtered.forEach((shape) => {
      const card = document.createElement("article");
      card.className = "shape-card";

      const defaultStageIdx = shape.stages.length - 1;
      const defaultStage = shape.stages[defaultStageIdx];

      const stageButtonsHtml = shape.stages
        .map(
          (st, i) =>
            `<button type="button" class="shape-stage-btn${i === defaultStageIdx ? " active" : ""}" data-stage-idx="${i}">${st.label}</button>`
        )
        .join("");

      card.innerHTML = `
        <div class="shape-media">
          <img src="${defaultStage.img}" alt="${shape.name} - ${defaultStage.label}" loading="lazy" />
          <span class="shape-badge">${shape.categoryLabel}</span>
          <button type="button" class="shape-zoom-btn" data-open-modal="${shape.id}">크게 보기 ⤢</button>
        </div>
        <div class="shape-body">
          <div class="shape-title-row">
            <h3>${shape.name}</h3>
            <span class="shape-en">${shape.en}</span>
          </div>
          <p class="shape-caption">${defaultStage.caption}</p>
          <p class="shape-desc">${shape.summary}</p>
          <div class="shape-stage-bar">${stageButtonsHtml}</div>
        </div>
      `;

      const imgEl = card.querySelector(".shape-media img");
      const capEl = card.querySelector(".shape-caption");
      const stageBtns = card.querySelectorAll(".shape-stage-btn");

      stageBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.stageIdx);
          const stage = shape.stages[idx];
          imgEl.src = stage.img;
          imgEl.alt = `${shape.name} - ${stage.label}`;
          capEl.textContent = stage.caption;
          stageBtns.forEach((b) => b.classList.toggle("active", b === btn));
        });
      });

      card.querySelector("[data-open-modal]").addEventListener("click", () => openModal(shape.id));
      shapesGrid.appendChild(card);
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentFilter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle("active", b === btn));
      renderShapes();
    });
  });

  renderShapes();

  // 5. Comparison Table
  const compareTableBody = document.getElementById("compareTableBody");
  SHAPES.forEach((shape) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${shape.name}</strong></td>
      <td>${shape.categoryLabel}</td>
      <td>${shape.baseShape}</td>
      <td>${shape.sideShape}</td>
      <td>${shape.faceCount}</td>
      <td>${shape.feature}</td>
    `;
    tr.addEventListener("click", () => openModal(shape.id));
    compareTableBody.appendChild(tr);
  });

  // 6. Modal
  const modal = document.getElementById("shapeModal");
  const modalCategory = document.getElementById("modalCategory");
  const modalTitle = document.getElementById("modalTitle");
  const modalStageTabs = document.getElementById("modalStageTabs");
  const modalImage = document.getElementById("modalImage");
  const modalCaption = document.getElementById("modalCaption");
  const modalDetails = document.getElementById("modalDetails");

  function openModal(shapeId) {
    const shape = SHAPES.find((s) => s.id === shapeId);
    if (!shape) return;

    modalCategory.textContent = shape.categoryLabel;
    modalTitle.textContent = `${shape.name} (${shape.en})`;
    modalDetails.innerHTML = shape.details.map((d) => `<li>${d}</li>`).join("");

    modalStageTabs.innerHTML = "";
    shape.stages.forEach((stage, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "stage-btn" + (i === 0 ? " active" : "");
      btn.textContent = stage.label;
      btn.addEventListener("click", () => {
        modalImage.src = stage.img;
        modalImage.alt = `${shape.name} - ${stage.label}`;
        modalCaption.textContent = stage.caption;
        modalStageTabs.querySelectorAll(".stage-btn").forEach((b) => b.classList.toggle("active", b === btn));
      });
      modalStageTabs.appendChild(btn);
    });

    modalImage.src = shape.stages[0].img;
    modalImage.alt = `${shape.name} - ${shape.stages[0].label}`;
    modalCaption.textContent = shape.stages[0].caption;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  modal.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", closeModal);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });

  // 7. Mini Quiz
  const quizCounter = document.getElementById("quizCounter");
  const quizScoreEl = document.getElementById("quizScore");
  const quizImage = document.getElementById("quizImage");
  const quizQuestion = document.getElementById("quizQuestion");
  const quizOptions = document.getElementById("quizOptions");
  const quizFeedback = document.getElementById("quizFeedback");
  const quizNextBtn = document.getElementById("quizNextBtn");
  const quizRestartBtn = document.getElementById("quizRestartBtn");

  let quizIndex = 0;
  let score = 0;
  let answered = false;

  function renderQuiz() {
    const item = QUIZ_DATA[quizIndex];
    answered = false;
    quizCounter.textContent = `문제 ${quizIndex + 1} / ${QUIZ_DATA.length}`;
    quizScoreEl.textContent = `점수: ${score}점`;
    quizImage.src = item.img;
    quizQuestion.textContent = item.question;
    quizFeedback.textContent = "";
    quizNextBtn.hidden = true;
    quizRestartBtn.hidden = true;

    quizOptions.innerHTML = "";
    item.options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-option";
      btn.textContent = opt;
      btn.addEventListener("click", () => handleQuizAnswer(btn, opt));
      quizOptions.appendChild(btn);
    });
  }

  function handleQuizAnswer(selectedBtn, selectedOpt) {
    if (answered) return;
    answered = true;
    const item = QUIZ_DATA[quizIndex];
    const isCorrect = selectedOpt === item.answer;

    if (isCorrect) {
      score += 25;
      selectedBtn.classList.add("correct");
      quizFeedback.textContent = `정답입니다! ${item.explain}`;
    } else {
      selectedBtn.classList.add("wrong");
      quizFeedback.textContent = `아쉽네요! 정답은 '${item.answer}'입니다. ${item.explain}`;
      quizOptions.querySelectorAll(".quiz-option").forEach((b) => {
        if (b.textContent === item.answer) b.classList.add("correct");
      });
    }

    quizScoreEl.textContent = `점수: ${score}점`;

    if (quizIndex < QUIZ_DATA.length - 1) {
      quizNextBtn.hidden = false;
    } else {
      quizFeedback.textContent += ` (최종 점수: ${score} / 100점)`;
      quizRestartBtn.hidden = false;
    }
  }

  quizNextBtn.addEventListener("click", () => {
    quizIndex += 1;
    renderQuiz();
  });

  quizRestartBtn.addEventListener("click", () => {
    quizIndex = 0;
    score = 0;
    renderQuiz();
  });

  renderQuiz();
})();
