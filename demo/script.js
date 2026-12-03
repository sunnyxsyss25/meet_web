// ==========================================
// 1. 定数・仮データ（話者A・Bのサンプル）
// ==========================================
const STORAGE_KEY = "meetpulse_session_v1";
const WS_SERVER_URL = "ws://localhost:3000";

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

let socket = null;
let mediaRecorder = null;
let mediaStream = null;
let isFirstLiveUtterance = true;

// DOM要素の取得
const els = {
    startLiveBtn: document.getElementById("startLiveBtn"),
    stopLiveBtn: document.getElementById("stopLiveBtn"),
    loadSampleBtn: document.getElementById("loadSampleBtn"),
    resetStorageBtn: document.getElementById("resetStorageBtn"),
    statusMessage: document.getElementById("statusMessage"),
    interimBox: document.getElementById("interimBox"),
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

        const checkbox = card.querySelector(".important-checkbox");
        checkbox.addEventListener("change", (e) => {
            u.checked = e.target.checked;
            saveToStorage();
            renderAll();
        });

        const pinBtn = card.querySelector(".pin-btn");
        pinBtn.addEventListener("click", () => {
            if (u.excitementType && !u.manualHighlight) {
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
// 6. リアルタイムサーバー連携（WebSocket ＋ 16kHz PCM音声送信）
// ==========================================
let audioContext = null;
let audioProcessor = null;
let audioInputNode = null;

function formatMsToTimestamp(ms) {
    const totalSec = Math.max(0, Math.floor((ms || 0) / 1000));
    const min = String(Math.floor(totalSec / 60)).padStart(2, "0");
    const sec = String(totalSec % 60).padStart(2, "0");
    return `${min}:${sec}`;
}

function detectExcitement(text, startMs, endMs) {
    const durationSec = (endMs - startMs) / 1000;
    if (durationSec > 0.5 && text.length >= 8 && text.length / durationSec >= 7.0) {
        return "tempo";
    }
    if (text.includes("！") || text.includes("!")) {
        return "volume";
    }
    return null;
}

// ブラウザの音声(Float32)をDeepgram用の16bit PCM(Int16)へ変換
function float32ToInt16(float32Array) {
    const int16Array = new Int16Array(float32Array.length);
    for (let i = 0; i < float32Array.length; i++) {
        const s = Math.max(-1, Math.min(1, float32Array[i]));
        int16Array[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }
    return int16Array.buffer;
}

async function startRealtimeRecording() {
    try {
        els.statusMessage.textContent = "サーバーに接続し、マイクの準備をしています...";
        socket = new WebSocket(WS_SERVER_URL);

        socket.onopen = async () => {
            try {
                mediaStream = await navigator.mediaDevices.getUserMedia({
                    audio: {
                        channelCount: 1,
                        echoCancellation: true,
                        noiseSuppression: true
                    }
                });

                // 16000Hzで音声をキャプチャ
                audioContext = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 16000 });
                audioInputNode = audioContext.createMediaStreamSource(mediaStream);
                audioProcessor = audioContext.createScriptProcessor(4096, 1, 1);

                audioProcessor.onaudioprocess = (e) => {
                    if (socket && socket.readyState === WebSocket.OPEN) {
                        const inputData = e.inputBuffer.getChannelData(0);
                        const pcmBuffer = float32ToInt16(inputData);
                        socket.send(pcmBuffer);
                    }
                };

                audioInputNode.connect(audioProcessor);
                audioProcessor.connect(audioContext.destination);

                // 初回録音時に仮データ（u-1〜u-4）だけが表示されている状態なら自動でクリア
                const isOnlySample = state.utterances.length > 0 && state.utterances.every((u) => String(u.id).startsWith("u-"));
                if (isOnlySample && isFirstLiveUtterance) {
                    state.utterances = [];
                    renderAll();
                }

                els.startLiveBtn.disabled = true;
                els.stopLiveBtn.disabled = false;
                els.interimBox.hidden = false;
                els.interimBox.textContent = "マイク入力待機中... 話しかけてください";
                els.statusMessage.textContent = "● リアルタイム録音中（話者識別・文字起こしを実行しています）";
            } catch (micErr) {
                console.error("マイク取得エラー:", micErr);
                els.statusMessage.textContent = "マイクへのアクセスが許可されませんでした。ブラウザのマイク設定を確認してください。";
                if (socket) socket.close();
            }
        };

        socket.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (!data.success || !data.utterance) return;

            const { speaker, text, start, end } = data.utterance;
            const speakerName = `話者${speaker || "A"}`;

            if (data.is_final) {
                isFirstLiveUtterance = false;
                els.interimBox.textContent = "次の発言を待機中...";

                const newUtterance = {
                    id: `live-${Date.now()}-${state.utterances.length + 1}`,
                    order: state.utterances.length + 1,
                    speaker: speakerName,
                    timestamp: formatMsToTimestamp(start),
                    text: text,
                    excitementType: detectExcitement(text, start, end),
                    checked: false,
                    manualHighlight: false,
                    note: ""
                };

                state.utterances.push(newUtterance);
                saveToStorage();
                renderAll();
            } else {
                els.interimBox.textContent = `【認識中】${speakerName}: ${text}...`;
            }
        };

        socket.onerror = (err) => {
            console.error("WebSocketエラー:", err);
            els.statusMessage.textContent =
                "リアルタイムサーバー（ws://localhost:3000）に接続できません。VS Codeで node server.js が起動しているか確認してください。";
        };

        socket.onclose = () => {
            stopRealtimeRecording(false);
        };
    } catch (err) {
        console.error(err);
        els.statusMessage.textContent = "録音の開始に失敗しました。";
    }
}

function stopRealtimeRecording(shouldCloseSocket = true) {
    if (audioProcessor) {
        audioProcessor.disconnect();
        audioProcessor = null;
    }
    if (audioInputNode) {
        audioInputNode.disconnect();
        audioInputNode = null;
    }
    if (audioContext) {
        audioContext.close();
        audioContext = null;
    }
    if (mediaStream) {
        mediaStream.getTracks().forEach((track) => track.stop());
        mediaStream = null;
    }
    if (shouldCloseSocket && socket && socket.readyState === WebSocket.OPEN) {
        socket.close();
    }
    socket = null;

    els.startLiveBtn.disabled = false;
    els.stopLiveBtn.disabled = true;
    els.interimBox.hidden = true;
    els.interimBox.textContent = "";
    els.statusMessage.textContent = "録音を停止しました。議事録データはブラウザに自動保存されています。";
}// ==========================================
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

els.startLiveBtn.addEventListener("click", () => {
    startRealtimeRecording();
});

els.stopLiveBtn.addEventListener("click", () => {
    stopRealtimeRecording(true);
});

els.loadSampleBtn.addEventListener("click", () => {
    state.utterances = cloneSampleData();
    state.selectedKeyword = null;
    isFirstLiveUtterance = true;
    saveToStorage();
    renderAll();
    els.statusMessage.textContent = "仮の話者A・Bデータを読み込みました。";
});

els.resetStorageBtn.addEventListener("click", () => {
    if (mediaRecorder) stopRealtimeRecording(true);
    localStorage.removeItem(STORAGE_KEY);
    state.utterances = cloneSampleData();
    state.selectedKeyword = null;
    state.selectedSpeaker = "ALL";
    state.onlyHighlights = false;
    isFirstLiveUtterance = true;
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
