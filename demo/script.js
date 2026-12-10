"use strict";

const STORAGE_KEY = "meet_session_v2";

const SAMPLE_UTTERANCES = [
  { id: "u-1", order: 1, speaker: "話者A", timestamp: "00:05", text: "今回のグループワークのテーマ、発表スライドの構成を先に決めませんか？", excitementType: null, checked: false, manualHighlight: false, note: "" },
  { id: "u-2", order: 2, speaker: "話者B", timestamp: "00:18", text: "賛成です！デモ画面を最初に見せると聞き手の注目が一気に集まりそうです！", excitementType: "volume", checked: true, manualHighlight: false, note: "導入はデモから始める案" },
  { id: "u-3", order: 3, speaker: "話者A", timestamp: "00:31", text: "あ、それいいですね！じゃあ役割分担も決めて、スライド作成とデモ準備を並行しましょう！", excitementType: "tempo", checked: false, manualHighlight: true, note: "並行作業で進める" },
  { id: "u-4", order: 4, speaker: "話者B", timestamp: "00:49", text: "明日の集合までに各自の担当パートをまとめて、発表練習を2回はやりたいです。", excitementType: null, checked: false, manualHighlight: false, note: "" },
  { id: "u-5", order: 5, speaker: "話者C", timestamp: "01:02", text: "発表練習の前に、一度全員で内容を確認する時間も作りたいです。", excitementType: null, checked: false, manualHighlight: false, note: "" }
];

const STOP_WORDS = new Set([
  "する", "した", "して", "です", "ます", "ある", "いる", "なる", "れる", "よう",
  "こと", "もの", "ため", "それ", "これ", "あれ", "ここ", "そこ", "たち", "さん",
  "くん", "ちゃん", "ので", "のに", "から", "まで", "より", "として", "について",
  "によって", "における", "では", "でも", "けど", "今回", "自分", "みんな"
]);

const state = {
  utterances: [],
  selectedSpeaker: "ALL",
  onlyHighlights: false,
  selectedKeyword: null
};

const $ = (id) => document.getElementById(id);
const els = {
  audioInput: $("audioInput"),
  fileName: $("fileName"),
  sendAudioBtn: $("sendAudioBtn"),
  loadSampleBtn: $("loadSampleBtn"),
  resetStorageBtn: $("resetStorageBtn"),
  statusMessage: $("statusMessage"),
  speakerFilter: $("speakerFilter"),
  onlyHighlightFilter: $("onlyHighlightFilter"),
  transcriptList: $("transcriptList"),
  highlightList: $("highlightList"),
  highlightCount: $("highlightCount"),
  highlightSummaryCount: $("highlightSummaryCount"),
  keywordCloud: $("keywordCloud"),
  clearKeywordBtn: $("clearKeywordBtn"),
  activeKeywordNotice: $("activeKeywordNotice"),
  activeKeywordText: $("activeKeywordText"),
  totalCount: $("totalCount"),
  speakerCount: $("speakerCount"),
  conversationChart: $("conversationChart"),
  minutesHighlights: $("minutesHighlights"),
  minutesNotes: $("minutesNotes"),
  todayLabel: $("todayLabel")
};

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function isHighlighted(item) {
  return Boolean(item.checked || item.manualHighlight || item.excitementType);
}

function speakerClass(speaker) {
  if (speaker === "話者A") return "speaker-A";
  if (speaker === "話者B") return "speaker-B";
  return "speaker-other";
}

function saveToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.utterances));
  } catch (error) {
    console.error("保存に失敗しました:", error);
    els.statusMessage.textContent = "ブラウザにデータを保存できませんでした。";
  }
}

function loadFromStorage() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    const parsed = value ? JSON.parse(value) : null;
    return Array.isArray(parsed) ? parsed : null;
  } catch (error) {
    console.error("保存データを読み込めません:", error);
    return null;
  }
}

function cloneSamples() {
  return SAMPLE_UTTERANCES.map((item) => ({ ...item }));
}

function extractKeywords(utterances, limit = 15) {
  const counts = new Map();
  utterances.forEach((item) => {
    const matches = (item.text || "").match(/[一-龠々〆ヵヶ]{2,}|[ァ-ヴー]{2,}|[A-Za-z0-9_]{2,}/g) || [];
    matches.forEach((word) => {
      if (!STOP_WORDS.has(word)) counts.set(word, (counts.get(word) || 0) + 1);
    });
  });
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "ja"))
    .slice(0, limit);
}

function renderSpeakerFilter() {
  const speakers = [...new Set(state.utterances.map((item) => item.speaker).filter(Boolean))];
  const current = state.selectedSpeaker;
  els.speakerFilter.innerHTML = '<option value="ALL">すべての話者</option>';
  speakers.forEach((speaker) => {
    const option = document.createElement("option");
    option.value = speaker;
    option.textContent = speaker;
    els.speakerFilter.appendChild(option);
  });
  state.selectedSpeaker = speakers.includes(current) ? current : "ALL";
  els.speakerFilter.value = state.selectedSpeaker;
}

function renderTranscript() {
  const filtered = state.utterances.filter((item) => {
    if (state.selectedSpeaker !== "ALL" && item.speaker !== state.selectedSpeaker) return false;
    if (state.onlyHighlights && !isHighlighted(item)) return false;
    if (state.selectedKeyword && !(item.text || "").includes(state.selectedKeyword)) return false;
    return true;
  });

  els.transcriptList.innerHTML = "";
  els.activeKeywordNotice.hidden = !state.selectedKeyword;
  els.activeKeywordText.textContent = state.selectedKeyword || "";

  if (!filtered.length) {
    els.transcriptList.innerHTML = '<p class="empty-msg">条件に一致する発言がありません。</p>';
    return;
  }

  filtered.forEach((item, index) => {
    const card = document.createElement("article");
    card.className = `utterance-card${isHighlighted(item) ? " is-highlighted" : ""}`;
    card.dataset.id = item.id || "";

    let excitement = "";
    if (item.excitementType === "volume") excitement = '<span class="excitement-badge excitement-volume">音量の変化</span>';
    if (item.excitementType === "tempo") excitement = '<span class="excitement-badge excitement-tempo">テンポの変化</span>';

    card.innerHTML = `
      <div class="utterance-top">
        <div class="utterance-meta">
          <span class="order-badge">#${escapeHtml(item.order ?? index + 1)}</span>
          <span class="speaker-badge ${speakerClass(item.speaker)}">${escapeHtml(item.speaker || "不明")}</span>
          <span class="time-label">${escapeHtml(item.timestamp || "--:--")}</span>
          ${excitement}
        </div>
        <div class="utterance-actions">
          <label class="check-label"><input class="important-checkbox" type="checkbox" ${item.checked ? "checked" : ""}><span>重要</span></label>
          <button class="pin-btn${item.manualHighlight ? " is-pinned" : ""}" type="button">${item.manualHighlight ? "★ ピン済" : "☆ ピン"}</button>
        </div>
      </div>
      <p class="utterance-text">${escapeHtml(item.text)}</p>
      <div class="highlight-note-box">
        <input class="note-input" type="text" aria-label="発言メモ" placeholder="この発言についてメモする" value="${escapeHtml(item.note || "")}">
      </div>`;

    card.querySelector(".important-checkbox").addEventListener("change", (event) => {
      item.checked = event.target.checked;
      saveToStorage();
      renderAll();
    });

    card.querySelector(".pin-btn").addEventListener("click", () => {
      item.manualHighlight = !item.manualHighlight;
      saveToStorage();
      renderAll();
    });

    card.querySelector(".note-input").addEventListener("input", (event) => {
      item.note = event.target.value;
      saveToStorage();
      renderHighlights();
      renderMinutes();
    });

    els.transcriptList.appendChild(card);
  });
}

function renderHighlights() {
  const items = state.utterances.filter(isHighlighted);
  els.highlightCount.textContent = String(items.length);
  els.highlightSummaryCount.textContent = `${items.length} POINTS`;
  els.highlightList.innerHTML = "";

  if (!items.length) {
    els.highlightList.innerHTML = '<li class="empty-msg">まだ重要ポイントはありません。発言一覧からチェックしてみましょう。</li>';
    return;
  }

  items.forEach((item) => {
    const reasons = [];
    if (item.checked) reasons.push("重要チェック");
    if (item.manualHighlight) reasons.push("手動ピン");
    if (item.excitementType === "volume") reasons.push("音量");
    if (item.excitementType === "tempo") reasons.push("テンポ");

    const li = document.createElement("li");
    li.className = "highlight-item";
    li.innerHTML = `
      <div class="highlight-item-meta">#${escapeHtml(item.order)} ・ <strong>${escapeHtml(item.speaker || "不明")}</strong> ・ ${escapeHtml(item.timestamp || "--:--")} ・ ${escapeHtml(reasons.join(" / "))}</div>
      <div class="highlight-item-text">${escapeHtml(item.text)}</div>
      ${item.note ? `<div class="highlight-item-note">メモ：${escapeHtml(item.note)}</div>` : ""}`;
    els.highlightList.appendChild(li);
  });
}

function renderKeywords() {
  const keywords = extractKeywords(state.utterances);
  els.keywordCloud.innerHTML = "";
  if (!keywords.length) {
    els.keywordCloud.innerHTML = '<p class="empty-msg">キーワードを抽出できませんでした。</p>';
    return;
  }
  keywords.forEach(([word, count]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `keyword-chip${state.selectedKeyword === word ? " is-active" : ""}`;
    button.textContent = `${word}　${count}`;
    button.addEventListener("click", () => {
      state.selectedKeyword = state.selectedKeyword === word ? null : word;
      activateTab("transcript");
      renderTranscript();
      renderKeywords();
    });
    els.keywordCloud.appendChild(button);
  });
}

function renderChart() {
  els.conversationChart.innerHTML = "";
  if (!state.utterances.length) {
    els.conversationChart.innerHTML = '<p class="empty-msg">発言データがありません。</p>';
    return;
  }
  state.utterances.forEach((item, index) => {
    const wrap = document.createElement("div");
    wrap.className = "chart-bar-wrap";
    const bar = document.createElement("button");
    bar.type = "button";
    const type = item.excitementType || "none";
    bar.className = `chart-bar ${type}`;
    const height = item.excitementType ? (type === "volume" ? 88 : 70) : 28 + ((index * 17) % 28);
    bar.style.height = `${height}px`;
    bar.title = `${item.timestamp || ""} ${item.speaker || ""}: ${item.text || ""}`;
    bar.setAttribute("aria-label", `${item.timestamp || ""}の発言を発言一覧で表示`);
    bar.addEventListener("click", () => {
      state.selectedSpeaker = "ALL";
      state.onlyHighlights = false;
      els.onlyHighlightFilter.checked = false;
      state.selectedKeyword = null;
      activateTab("transcript");
      renderAll();
      const target = els.transcriptList.querySelector(`[data-id="${CSS.escape(String(item.id || ""))}"]`);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
        target.classList.add("chart-target");
        window.setTimeout(() => target.classList.remove("chart-target"), 1200);
      }
    });
    const label = document.createElement("span");
    label.className = "chart-bar-label";
    label.textContent = item.timestamp || `#${index + 1}`;
    wrap.append(bar, label);
    els.conversationChart.appendChild(wrap);
  });
}

function renderMinutes() {
  const important = state.utterances.filter(isHighlighted);
  const notes = state.utterances.filter((item) => item.note && item.note.trim());
  els.minutesHighlights.innerHTML = important.length
    ? important.map((item) => `<div class="minutes-entry"><small>${escapeHtml(item.speaker || "不明")} ・ ${escapeHtml(item.timestamp || "--:--")}</small>${escapeHtml(item.text)}</div>`).join("")
    : '<p class="empty-msg">重要チェックされた発言はまだありません。</p>';
  els.minutesNotes.innerHTML = notes.length
    ? notes.map((item) => `<div class="minutes-entry"><small>${escapeHtml(item.speaker || "不明")} ・ ${escapeHtml(item.timestamp || "--:--")}</small>${escapeHtml(item.note)}</div>`).join("")
    : '<p class="empty-msg">発言メモはまだありません。</p>';
}

function renderStats() {
  els.totalCount.textContent = String(state.utterances.length);
  els.speakerCount.textContent = String(new Set(state.utterances.map((item) => item.speaker).filter(Boolean)).size);
}

function renderAll() {
  renderSpeakerFilter();
  renderStats();
  renderTranscript();
  renderHighlights();
  renderKeywords();
  renderChart();
  renderMinutes();
}

function activateTab(name) {
  document.querySelectorAll(".app-tab").forEach((tab) => {
    const active = tab.dataset.tab === name;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });
  document.querySelectorAll(".app-panel").forEach((panel) => {
    const active = panel.id === `panel-${name}`;
    panel.classList.toggle("active", active);
    panel.hidden = !active;
  });
}

async function uploadAudioToServer(file) {
  const endpoint = "/api/transcribe";
  const formData = new FormData();
  formData.append("audio", file);
  els.sendAudioBtn.disabled = true;
  els.statusMessage.textContent = `「${file.name}」を送信しています。文字起こしが終わるまでお待ちください。`;

  try {
    const response = await fetch(endpoint, { method: "POST", body: formData });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data.utterances)) {
      throw new Error("レスポンスに utterances 配列がありません");
    }

    state.utterances = data.utterances.map((item, index) => ({
      id: item.id || `u-${Date.now()}-${index}`,
      order: item.order ?? index + 1,
      speaker: item.speaker || "話者A",
      timestamp: item.timestamp || "--:--",
      text: item.text || "",
      excitementType: ["volume", "tempo"].includes(item.excitementType) ? item.excitementType : null,
      checked: false,
      manualHighlight: false,
      note: ""
    }));
    state.selectedSpeaker = "ALL";
    state.onlyHighlights = false;
    state.selectedKeyword = null;
    els.onlyHighlightFilter.checked = false;
    saveToStorage();
    renderAll();
    activateTab("transcript");
    els.statusMessage.textContent = `「${file.name}」の文字起こしデータを読み込みました。`;
  } catch (error) {
    console.error(error);
    els.statusMessage.textContent = `サーバーとの通信に失敗しました（${error.message}）。サーバーの起動状態とAPIのURL・返却形式を確認してください。`;
  } finally {
    els.sendAudioBtn.disabled = !els.audioInput.files?.length;
  }
}

document.querySelectorAll(".app-tab").forEach((tab) => {
  tab.addEventListener("click", () => activateTab(tab.dataset.tab));
});

els.audioInput.addEventListener("change", () => {
  const file = els.audioInput.files && els.audioInput.files[0];
  els.sendAudioBtn.disabled = !file;
  els.fileName.textContent = file ? file.name : "音声ファイルを選択";
});

els.sendAudioBtn.addEventListener("click", () => {
  const file = els.audioInput.files && els.audioInput.files[0];
  if (file) uploadAudioToServer(file);
});

els.loadSampleBtn.addEventListener("click", () => {
  state.utterances = cloneSamples();
  state.selectedSpeaker = "ALL";
  state.onlyHighlights = false;
  state.selectedKeyword = null;
  els.onlyHighlightFilter.checked = false;
  saveToStorage();
  renderAll();
  activateTab("transcript");
  els.statusMessage.textContent = "サンプルデータを読み込みました。チェックやメモを試せます。";
});

els.resetStorageBtn.addEventListener("click", () => {
  const confirmed = window.confirm("保存したチェック・メモをリセットして、サンプルデータに戻しますか？");
  if (!confirmed) return;
  localStorage.removeItem(STORAGE_KEY);
  state.utterances = cloneSamples();
  state.selectedSpeaker = "ALL";
  state.onlyHighlights = false;
  state.selectedKeyword = null;
  els.onlyHighlightFilter.checked = false;
  els.speakerFilter.value = "ALL";
  saveToStorage();
  renderAll();
  activateTab("transcript");
  els.statusMessage.textContent = "保存データをリセットし、サンプルデータに戻しました。";
});

els.speakerFilter.addEventListener("change", (event) => {
  state.selectedSpeaker = event.target.value;
  renderTranscript();
});

els.onlyHighlightFilter.addEventListener("change", (event) => {
  state.onlyHighlights = event.target.checked;
  renderTranscript();
});

els.clearKeywordBtn.addEventListener("click", () => {
  state.selectedKeyword = null;
  renderTranscript();
  renderKeywords();
});

(function init() {
  const saved = loadFromStorage();
  state.utterances = saved && saved.length ? saved : cloneSamples();
  els.todayLabel.textContent = new Intl.DateTimeFormat("ja-JP", {
    year: "numeric", month: "long", day: "numeric"
  }).format(new Date());
  renderAll();
})();
