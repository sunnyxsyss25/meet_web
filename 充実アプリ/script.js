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
// 2. 会話の活発さグラフ（音量 × テンポ）
// ===================================
const activityChart = document.getElementById("activityChart");

const activityData = [
  22, 35, 28, 40, 32, 55, 75, 90, 68, 48,
  35, 60, 82, 95, 75, 55, 40, 30, 50, 65
];

if (activityChart) {
  activityData.forEach(height => {
    const bar = document.createElement("i");
    bar.style.height = height + "%";
    if (height >= 80) {
      bar.classList.add("highlight");
    }
    activityChart.appendChild(bar);
  });
}

// ===================================
// 3. APP PREVIEW - タブ切り替え
// ===================================
const appTabs = document.querySelectorAll(".app-tab");
const appPanels = document.querySelectorAll(".app-panel");

appTabs.forEach(tab => {
  tab.addEventListener("click", () => {
    const target = tab.dataset.tab;

    appTabs.forEach(item => {
      const isSelected = item === tab;
      item.classList.toggle("active", isSelected);
      item.setAttribute("aria-selected", isSelected ? "true" : "false");
    });

    appPanels.forEach(panel => {
      const isTarget = panel.id === target;
      panel.classList.toggle("active", isTarget);
      panel.hidden = !isTarget;
    });
  });
});

// ===================================
// 4. DEMO - カテゴリー別の表示切り替え
// ===================================
const filters = document.querySelectorAll(".filter");
const demoItems = document.querySelectorAll(".demo-transcript-item");

filters.forEach(button => {
  button.addEventListener("click", () => {
    filters.forEach(item => item.classList.remove("active"));
    button.classList.add("active");

    const selected = button.dataset.filter;

    demoItems.forEach(item => {
      if (selected === "all" || item.dataset.category === selected) {
        item.style.display = "block";
      } else {
        item.style.display = "none";
      }
    });
  });
});

// ===================================
// 5. DEMO - チェックボックスの編集機能
// ===================================
const checkboxes = document.querySelectorAll(
  '.demo-transcript-item input[type="checkbox"]'
);
const checkedCount = document.getElementById("checkedCount");
const editStatus = document.getElementById("editStatus");

function updateCheckedCount() {
  const count = document.querySelectorAll(
    '.demo-transcript-item input[type="checkbox"]:checked'
  ).length;

  if (checkedCount) {
    checkedCount.innerHTML = `${String(count).padStart(2, "0")} <em>件</em>`;
  }

  if (editStatus) {
    editStatus.textContent = `現在 ${count} 件の重要ポイントを選択中`;
  }
}

checkboxes.forEach(checkbox => {
  checkbox.addEventListener("change", updateCheckedCount);
});

updateCheckedCount();

// ===================================
// 6. DEMO - 話者名のリアルタイム変更
// ===================================
const speakerInputs = document.querySelectorAll(".speaker-input");

speakerInputs.forEach(input => {
  input.addEventListener("input", () => {
    const speakerKey = input.dataset.speaker;
    const newName = input.value.trim() || `Speaker ${speakerKey.toUpperCase()}`;

    const targets = document.querySelectorAll(
      `.speaker-name-label[data-speaker-target="${speakerKey}"]`
    );

    targets.forEach(label => {
      label.textContent = newName;
    });
  });
});

// ===================================
// 7. スクロール時のセクション表示アニメーション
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