// ==========================================
// 1. 定数・仮データ（話者A・Bのサンプル）
// ==========================================
const STORAGE_KEY = "meetpulse_session_v1";

// Oさんのサーバーから返ってくるデータ形式の例
// excitementType: "volume"（音量盛り上がり） | "tempo"（テンポ盛り上がり） | null
const SAMPLE_UTTERANCES = [
  {
    id: "u-1",
    order: 1,
    speaker: "話者A",
    timestamp: "00:05",
    text: "今回のグループワークのテーマ、発表スライドの構成を先に決めませんか？",
    excitementType: null,
    checked: false,
    manualHighlight: false,
    note: ""
  },
  {
    id: "u-2",
    order: 2,
    speaker: "話者B",
    timestamp: "00:18",
    text: "賛成です！デモ画面を最初に見せると聞き手の注目が一気に集まりそうです！",
    excitementType: "volume",
    checked: true,
    manualHighlight: false,
    note: "導入はデモから始める案"
  },
  {
    id: "u-3",
    order: 3,
    speaker: "話者A",
    timestamp: "00:31",
    text: "あ、それいいですね！じゃあ役割分担も決めて、スライド作成とデモ準備を並行しましょう！",
    excitementType: "tempo",
    checked: false,
    manualHighlight: true,
    note: "並行作業で進める"
  },
  {
    id: "u-4",
    order: 4,
    speaker: "話者B",
    timestamp: "00:49",
    text: "明日の集合までに各自の担当パートをまとめて、発表練習を2回はやりたいです。",
    excitementType: null,
    checked: false,
    manualHighlight: false,
    note: ""
  }
];

// 日本語の頻出語抽出用ストップワード（助詞・一般的なつなぎ語を除外）
const STOP_WORDS = new Set([
  "する", "した", "して", "です", "ます", "ある", "いる", "なる", "れる",
  "よう", "こと", "もの", "ため", "それ", "これ", "あれ", "ここ", "そこ",
  "たち", "さん", "くん", "ちゃん", "ので", "のに", "から", "まで", "より",
  "として", "について", "によって", "における", "では", "でも", "けど", "が",
  "を", "に", "へ", "と", "で", "や", "の", "は", "も", "か", "ね", "よ", "な"
]);

// ==========================================
// 2. アプリ状態管理
// ==========================================
let state = {
  utterances: [],
  selectedSpeaker: "ALL",
  onlyHighlights: false,
  selectedKeyword: null
};

// DOM要素の取得
const els = {
  audioInput: document.getElementById("audioInput"),
  sendAudioBtn: document.getElementById("sendAudioBtn"),
  loadSampleBtn: document.getElementById("loadSampleBtn"),
  resetStorageBtn: document.getElementById("resetStorageBtn"),
  statusMessage: document.getElementById("statusMessage"),
  speakerFilter: document.getElementById("speakerFilter"),
  onlyHighlightFilter: document.getElementById("onlyHighlightFilter"),
  transcriptList: document.getElementById("transcriptList"),
  highlightList: document.getElementById("highlightList"),
  highlightCount: document.getElementById("highlightCount"),
  keywordCloud: document.getElementById("keywordCloud"),
  clearKeywordBtn: document.getElementById("clearKeywordBtn")
};

// ==========================================
// 3. 保存（localStorage）と読み込み
// ==========================================
function saveToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.utterances));
  } catch (err) {
    console.error("localStorage保存エラー:", err);
  }
}

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch (err) {
    console.error("localStorage読み込みエラー:", err);
    return null;
  }
}

function cloneSampleData() {
  return SAMPLE_UTTERANCES.map((item, idx) => ({
    ...item,
    order: item.order ?? idx + 1,
    checked: Boolean(item.checked),
    manualHighlight: Boolean(item.manualHighlight),
    note: item.note ?? ""
  }));
}

// ==========================================
// 4. テキストマイニング（簡易キーワード抽出）
// ==========================================
function extractKeywords(utterances, topN = 10) {
  const freqMap = new Map();

  utterances.forEach((u) => {
    // 漢字・カタカナ・英数字の連続を単語候補として抽出（簡易形態素分割の代替）
    const tokens = (u.text || "").match(/[一-龠々〆ヵヶ]{2,}|[ァ-ヴー]{2,}|[A-Za-z0-9_]{2,}/g) || [];
    tokens.forEach((rawToken) => {
      const token = rawToken.trim();
      if (!token || STOP_WORDS.has(token)) return;
      freqMap.set(token, (freqMap.get(token) || 0) + 1);
    });
  });

  return Array.from(freqMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, topN);
}

// ==========================================
// 5. 画面描画（レンダリング）
// ==========================================
function getSpeakerClass(speaker) {
  if (speaker === "話者A") return "speaker-A";
  if (speaker === "話者B") return "speaker-B";
  return "speaker-other";
}

function isHighlighted(u) {
  // チェック済み、手動ハイライトピン、または盛り上がり検知をハイライト対象とする
  return Boolean(u.checked || u.manualHighlight || u.excitementType);
}

function renderSpeakerFilterOptions() {
  const speakers = Array.from(new Set(state.utterances.map((u) => u.speaker).filter(Boolean)));
  const currentValue = state.selectedSpeaker;

  els.speakerFilter.innerHTML = `<option value="ALL">すべての話者</option>`;
  speakers.forEach((sp) => {
    const opt = document.createElement("option");
    opt.value = sp;
    opt.textContent = sp;
    els.speakerFilter.appendChild(opt);
  });

  els.speakerFilter.value = speakers.includes(currentValue) ? currentValue : "ALL";
  state.selectedSpeaker = els.speakerFilter.value;
}

function renderTranscript() {
  const filtered = state.utterances.filter((u) => {
    if (state.selectedSpeaker !== "ALL" && u.speaker !== state.selectedSpeaker) {
      return false;
    }
    if (state.onlyHighlights && !isHighlighted(u)) {
      return false;
    }
    if (state.selectedKeyword && !(u.text || "").includes(state.selectedKeyword)) {
      return false;
    }
    return true;
  });

  els.transcriptList.innerHTML = "";

  if (filtered.length === 0) {
    els.transcriptList.innerHTML = `<p class="empty-msg">条件に一致する発言がありません。</p>`;
    return;
  }

  filtered.forEach((u, index) => {
    const highlighted = isHighlighted(u);
    const card = document.createElement("article");
    card.className = `utterance-card ${highlighted ? "is-highlighted" : ""}`;
    card.dataset.id = u.id;

    let excitementHtml = "";
    if (u.excitementType === "volume") {
      excitementHtml = `<span class="excitement-badge excitement-volume">盛り上がり：音量大</span>`;
    } else if (u.excitementType === "tempo") {
      excitementHtml = `<span class="excitement-badge excitement-tempo">盛り上がり：テンポ速</span>`;
    }

    card.innerHTML = `
      <div class="utterance-top">
        <div class="utterance-meta">
          <span class="order-badge">#${u.order ?? index + 1}</span>
          <span class="speaker-badge ${getSpeakerClass(u.speaker)}">${escapeHtml(u.speaker || "不明")}</span>
          <span class="time-label">${escapeHtml(u.timestamp || "--:--")}</span>
          ${excitementHtml}
        </div>
        <div class="utterance-actions">
          <label class="check-label">
            <input type="checkbox" class="important-checkbox" ${u.checked ? "checked" : ""} />
            <span>重要</span>
          </label>
          <button type="button" class="pin-btn ${u.manualHighlight ? "is-pinned" : ""}" title="手動ハイライトピン">
            ${u.manualHighlight ? "★ ピン済" : "☆ ピン"}
          </button>
        </div>
      </div>
      <p class="utterance-text">${escapeHtml(u.text)}</p>
      <div class="highlight-note-box">
        <input
          type="text"
          class="note-input"
          placeholder="ハイライトメモ（例：発表で使うポイント）"
          value="${escapeAttr(u.note || "")}"
        />
      </div>
    `;

    // 重要チェックボックス変更
    const checkbox = card.querySelector(".important-checkbox");
    checkbox.addEventListener("change", (e) => {
      u.checked = e.target.checked;
      saveToStorage();
      renderAll();
    });

    // 手動ハイライトピン切替（盛り上がり検知の解除・再付与も兼ねる）
    const pinBtn = card.querySelector(".pin-btn");
    pinBtn.addEventListener("click", () => {
      if (u.excitementType && !u.manualHighlight) {
        // 自動盛り上がりがある状態でピン操作された場合、手動フラグをトグル
        u.manualHighlight = true;
      } else {
        u.manualHighlight = !u.manualHighlight;
        if (!u.manualHighlight) {
          u.excitementType = null;
        }
      }
      saveToStorage();
      renderAll();
    });

    // メモ入力
    const noteInput = card.querySelector(".note-input");
    noteInput.addEventListener("input", (e) => {
      u.note = e.target.value;
      saveToStorage();
      renderHighlightList();
    });

    els.transcriptList.appendChild(card);
  });
}

function renderHighlightList() {
  const items = state.utterances.filter((u) => isHighlighted(u));
  els.highlightCount.textContent = `${items.length}件`;
  els.highlightList.innerHTML = "";

  if (items.length === 0) {
    els.highlightList.innerHTML = `<p class="empty-msg">まだハイライトされた発言はありません。</p>`;
    return;
  }

  items.forEach((u) => {
    const li = document.createElement("li");
    li.className = "highlight-item";

    const reasons = [];
    if (u.checked) reasons.push("重要チェック");
    if (u.manualHighlight) reasons.push("手動ピン");
    if (u.excitementType === "volume") reasons.push("音量盛り上がり");
    if (u.excitementType === "tempo") reasons.push("テンポ盛り上がり");

    li.innerHTML = `
      <div class="highlight-item-meta">
        #${u.order} ・ <strong>${escapeHtml(u.speaker)}</strong>（${escapeHtml(u.timestamp || "--:--")}）［${reasons.join(" / ")}］
      </div>
      <div>${escapeHtml(u.text)}</div>
      ${u.note ? `<div class="highlight-item-note">メモ: ${escapeHtml(u.note)}</div>` : ""}
    `;
    els.highlightList.appendChild(li);
  });
}

function renderKeywordCloud() {
  const keywords = extractKeywords(state.utterances, 10);
  els.keywordCloud.innerHTML = "";

  if (keywords.length === 0) {
    els.keywordCloud.innerHTML = `<p class="empty-msg">キーワードを抽出できませんでした。</p>`;
    els.clearKeywordBtn.hidden = true;
    return;
  }

  keywords.forEach(([word, count]) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `keyword-chip ${state.selectedKeyword === word ? "is-active" : ""}`;
    btn.textContent = `${word} (${count})`;
    btn.addEventListener("click", () => {
      state.selectedKeyword = state.selectedKeyword === word ? null : word;
      renderTranscript();
      renderKeywordCloud();
    });
    els.keywordCloud.appendChild(btn);
  });

  els.clearKeywordBtn.hidden = !state.selectedKeyword;
}

function renderAll() {
  renderSpeakerFilterOptions();
  renderTranscript();
  renderHighlightList();
  renderKeywordCloud();
}

// ==========================================
// 6. Oさんのサーバー連携（音声送信）
// ==========================================
async function uploadAudioToServer(file) {
  // Oさんのエンドポイントに合わせてURLを調整してください（例: http://localhost:3000/api/transcribe）
  const endpoint = "/api/transcribe";
  const formData = new FormData();
  formData.append("audio", file);

  els.sendAudioBtn.disabled = true;
  els.statusMessage.textContent = `「${file.name}」を送信し、文字起こし・話者識別を実行中...`;

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      body: formData
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = await res.json();
    // 期待する形式: { utterances: [ { speaker, timestamp, text, excitementType } ] }
    const list = Array.isArray(data.utterances) ? data.utterances : [];
    state.utterances = list.map((item, idx) => ({
      id: item.id || `u-${Date.now()}-${idx}`,
      order: item.order ?? idx + 1,
      speaker: item.speaker || "話者A",
      timestamp: item.timestamp || "--:--",
      text: item.text || "",
      excitementType: item.excitementType || null,
      checked: false,
      manualHighlight: false,
      note: ""
    }));
    saveToStorage();
    renderAll();
    els.statusMessage.textContent = "サーバーから文字起こしデータを取得しました。";
  } catch (err) {
    console.error(err);
    els.statusMessage.textContent =
      "サーバー通信に失敗しました（Oさんのサーバー起動前やCORS設定の可能性があります）。仮データで操作を続けられます。";
  } finally {
    els.sendAudioBtn.disabled = !els.audioInput.files?.length;
  }
}

// ==========================================
// 7. エスケープ処理＆イベント登録
// ==========================================
function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeAttr(str) {
  return escapeHtml(str).replaceAll("\n", " ");
}

els.audioInput.addEventListener("change", () => {
  els.sendAudioBtn.disabled = !els.audioInput.files?.length;
});

els.sendAudioBtn.addEventListener("click", () => {
  const file = els.audioInput.files?.[0];
  if (file) uploadAudioToServer(file);
});

els.loadSampleBtn.addEventListener("click", () => {
  state.utterances = cloneSampleData();
  state.selectedKeyword = null;
  saveToStorage();
  renderAll();
  els.statusMessage.textContent = "仮の話者A・Bデータを読み込みました。";
});

els.resetStorageBtn.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  state.utterances = cloneSampleData();
  state.selectedKeyword = null;
  state.selectedSpeaker = "ALL";
  state.onlyHighlights = false;
  els.onlyHighlightFilter.checked = false;
  saveToStorage();
  renderAll();
  els.statusMessage.textContent = "保存データをリセットし、初期状態に戻しました。";
});

els.speakerFilter.addEventListener("change", (e) => {
  state.selectedSpeaker = e.target.value;
  renderTranscript();
});

els.onlyHighlightFilter.addEventListener("change", (e) => {
  state.onlyHighlights = e.target.checked;
  renderTranscript();
});

els.clearKeywordBtn.addEventListener("click", () => {
  state.selectedKeyword = null;
  renderTranscript();
  renderKeywordCloud();
});

// 初期起動
(function init() {
  const saved = loadFromStorage();
  if (saved && saved.length > 0) {
    state.utterances = saved;
    els.statusMessage.textContent = "前回のチェック・ハイライト状態を localStorage から復元しました。";
  } else {
    state.utterances = cloneSampleData();
  }
  renderAll();
})();
