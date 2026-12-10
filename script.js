// ===================================
// 1. ヒーロー部分の音声波形
// ===================================
const heroWave = document.getElementById("heroWave");

const waveHeights = [
  20, 35, 50, 28, 65, 40, 75, 45, 30, 60,
  85, 55, 35, 70, 95, 60, 40, 75, 50, 30,
  65, 90, 45, 60, 35, 80, 50, 25, 60, 40
];

if (heroWave) {
  waveHeights.forEach(height => {
    const bar = document.createElement("i");
    bar.style.height = height + "%";
    heroWave.appendChild(bar);
  });
}

// ===================================
// 2. 音量 × テンポグラフデータ（App Preview用 & Demo用）
// ===================================
const barsDatasets = {
  preview: [
    { height: 30, time: "14:00", targetMsg: "msg-1" },
    { height: 48, time: "14:02", targetMsg: "msg-1" },
    { height: 90, time: "14:04", targetMsg: "msg-1", peak: true },
    { height: 55, time: "14:06", targetMsg: "msg-1" },
    { height: 42, time: "14:07", targetMsg: "msg-2" },
    { height: 64, time: "14:08", targetMsg: "msg-2" },
    { height: 46, time: "14:10", targetMsg: "msg-2" },
    { height: 74, time: "14:11", targetMsg: "msg-3" },
    { height: 94, time: "14:12", targetMsg: "msg-3", peak: true },
    { height: 76, time: "14:13", targetMsg: "msg-3" },
    { height: 45, time: "14:14", targetMsg: "msg-4" },
    { height: 60, time: "14:15", targetMsg: "msg-4" },
    { height: 42, time: "14:17", targetMsg: "msg-4" },
    { height: 70, time: "14:18", targetMsg: "msg-5" },
    { height: 88, time: "14:19", targetMsg: "msg-5", peak: true },
    { height: 62, time: "14:20", targetMsg: "msg-5" },
    { height: 48, time: "14:21", targetMsg: "msg-6" },
    { height: 65, time: "14:22", targetMsg: "msg-6" }
  ],
  demo: [
    { height: 28, time: "10:30", targetMsg: "msg-1" },
    { height: 42, time: "10:31", targetMsg: "msg-1" },
    { height: 88, time: "10:32", targetMsg: "msg-1", peak: true },
    { height: 52, time: "10:33", targetMsg: "msg-1" },
    { height: 38, time: "10:34", targetMsg: "msg-2" },
    { height: 62, time: "10:35", targetMsg: "msg-2" },
    { height: 45, time: "10:36", targetMsg: "msg-2" },
    { height: 70, time: "10:38", targetMsg: "msg-3" },
    { height: 95, time: "10:39", targetMsg: "msg-3", peak: true },
    { height: 78, time: "10:40", targetMsg: "msg-3" },
    { height: 44, time: "10:42", targetMsg: "msg-4" },
    { height: 58, time: "10:43", targetMsg: "msg-4" },
    { height: 40, time: "10:45", targetMsg: "msg-4" },
    { height: 72, time: "10:46", targetMsg: "msg-5" },
    { height: 90, time: "10:47", targetMsg: "msg-5", peak: true },
    { height: 65, time: "10:49", targetMsg: "msg-5" },
    { height: 48, time: "10:51", targetMsg: "msg-6" },
    { height: 64, time: "10:52", targetMsg: "msg-6" }
  ]
};

// ===================================
// 3. 統一アプリウィンドウの初期化（App Preview & Demo 両対応）
// ===================================
const appWindows = document.querySelectorAll(".app-window");

appWindows.forEach(appWindow => {
  const instanceKey = appWindow.dataset.appInstance || "demo";
  const activityBarsData = barsDatasets[instanceKey] || barsDatasets.demo;

  const tabs = appWindow.querySelectorAll(".app-tab");
  const panels = appWindow.querySelectorAll(".app-panel");
  const filters = appWindow.querySelectorAll(".filter");
  const transcriptItems = appWindow.querySelectorAll(".app-transcript-item");
  const checkboxes = appWindow.querySelectorAll('.app-transcript-item input[type="checkbox"]');
  const checkedCountEls = appWindow.querySelectorAll(".js-checked-count");
  const editStatusEl = appWindow.querySelector("#editStatus");
  const barsContainer = appWindow.querySelector(".js-interactive-bars");
  const minutesToggleBtns = appWindow.querySelectorAll(".minutes-toggle-btn");

  // タブ切り替え関数
  function activateTab(targetName) {
    tabs.forEach(tab => {
      const isSelected = tab.dataset.tab === targetName;
      tab.classList.toggle("active", isSelected);
      tab.setAttribute("aria-selected", isSelected ? "true" : "false");
    });

    panels.forEach(panel => {
      const isTarget = panel.dataset.panel === targetName;
      panel.classList.toggle("active", isTarget);
      panel.hidden = !isTarget;
    });
  }

  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      activateTab(tab.dataset.tab);
    });
  });

  // カテゴリー絞り込み
  filters.forEach(button => {
    button.addEventListener("click", () => {
      filters.forEach(item => item.classList.remove("active"));
      button.classList.add("active");

      const selected = button.dataset.filter;
      transcriptItems.forEach(item => {
        if (selected === "all" || item.dataset.category === selected) {
          item.style.display = "flex";
        } else {
          item.style.display = "none";
        }
      });
    });
  });

  // チェックボックス数の更新
  function updateCheckedCount() {
    const count = appWindow.querySelectorAll(
      '.app-transcript-item input[type="checkbox"]:checked'
    ).length;

    checkedCountEls.forEach(el => {
      el.innerHTML = `${String(count).padStart(2, "0")} <small>件</small>`;
    });

    if (editStatusEl) {
      editStatusEl.textContent = `現在 ${count} 件の重要ポイントを選択中`;
    }
  }

  checkboxes.forEach(checkbox => {
    checkbox.addEventListener("change", updateCheckedCount);
  });
  updateCheckedCount();

  // 音量・テンポグラフのバー生成＆クリックで対話内容へジャンプ
  if (barsContainer) {
    activityBarsData.forEach(barData => {
      const barBtn = document.createElement("button");
      barBtn.type = "button";
      barBtn.className = "chart-bar-btn" + (barData.peak ? " peak" : "");
      barBtn.style.height = barData.height + "%";
      barBtn.dataset.tooltip = `${barData.time} の発言へ移動`;
      barBtn.setAttribute("aria-label", `${barData.time} の対話内容へ移動`);

      barBtn.addEventListener("click", () => {
        activateTab("transcript");

        filters.forEach(btn => {
          btn.classList.toggle("active", btn.dataset.filter === "all");
        });
        transcriptItems.forEach(item => {
          item.style.display = "flex";
          item.classList.remove("is-jumped");
        });

        const targetItem = appWindow.querySelector(
          `.app-transcript-item[data-msg-id="${barData.targetMsg}"]`
        );
        if (targetItem) {
          targetItem.scrollIntoView({ behavior: "smooth", block: "center" });
          targetItem.classList.add("is-jumped");
          setTimeout(() => {
            targetItem.classList.remove("is-jumped");
          }, 2600);
        }
      });

      barsContainer.appendChild(barBtn);
    });
  }

  // 自動議事録の「▾」展開アコーディオン
  minutesToggleBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".minutes-card");
      const list = card.querySelector(".minutes-dialogue-list");
      const isOpen = card.classList.toggle("is-open");

      btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
      if (list) {
        list.hidden = !isOpen;
      }
    });
  });
});

// ===================================
// 4. DEMO - 話者名のリアルタイム変更
// ===================================
const speakerInputs = document.querySelectorAll(".speaker-input");

speakerInputs.forEach(input => {
  input.addEventListener("input", () => {
    const speakerKey = input.dataset.speaker;
    const newName = input.value.trim() || `Speaker ${speakerKey.toUpperCase()}`;

    const demoWindow = document.querySelector('.app-window[data-app-instance="demo"]');
    if (!demoWindow) return;

    const targets = demoWindow.querySelectorAll(
      `.speaker-name-label[data-speaker-target="${speakerKey}"]`
    );

    targets.forEach(label => {
      label.textContent = newName;
    });
  });
});

// ===================================
// 5. スクロール時のセクション表示アニメーション
// ===================================
const revealSections = document.querySelectorAll(".reveal");

const revealObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
      }
    });
  },
  { threshold: 0.08 }
);

revealSections.forEach(section => {
  revealObserver.observe(section);
});