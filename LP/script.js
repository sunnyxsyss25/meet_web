document.addEventListener("DOMContentLoaded", () => {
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
    heroWave.innerHTML = "";
    waveHeights.forEach(height => {
      const bar = document.createElement("i");
      bar.style.height = height + "%";
      heroWave.appendChild(bar);
    });
  }

  // ===================================
  // 2. リアルな10発言の会議シーンデータ
  // ===================================
  const scenesData = {
    product: {
      date: "NOVEMBER 26, 2026 · 10:30 - 11:02",
      title: "新商品の企画会議（大学生向けタスク管理アプリ）",
      duration: "32:18",
      speakers: {
        a: "Saki（田中）",
        b: "Kenta（佐藤）",
        c: "Mio（鈴木）",
        d: "Yuta（高橋）"
      },
      chartLabels: ["10:31（導入・提案）", "10:39（機能議論ピーク）", "10:53（決定・締め）"],
      bars: [
        { height: 34, time: "10:31", targetMsg: "m1" },
        { height: 86, time: "10:31", targetMsg: "m1" },
        { height: 48, time: "10:33", targetMsg: "m2" },
        { height: 55, time: "10:33", targetMsg: "m2" },
        { height: 92, time: "10:35", targetMsg: "m3" },
        { height: 68, time: "10:35", targetMsg: "m3" },
        { height: 85, time: "10:37", targetMsg: "m4" },
        { height: 42, time: "10:39", targetMsg: "m5" },
        { height: 52, time: "10:39", targetMsg: "m5" },
        { height: 78, time: "10:42", targetMsg: "m6" },
        { height: 96, time: "10:42", targetMsg: "m6" },
        { height: 64, time: "10:44", targetMsg: "m6" },
        { height: 46, time: "10:45", targetMsg: "m7" },
        { height: 58, time: "10:46", targetMsg: "m7" },
        { height: 89, time: "10:48", targetMsg: "m8" },
        { height: 74, time: "10:49", targetMsg: "m8" },
        { height: 60, time: "10:51", targetMsg: "m9" },
        { height: 45, time: "10:53", targetMsg: "m10" }
      ],
      messages: [
        {
          id: "m1",
          speaker: "a",
          time: "10:31",
          category: "アイデア",
          aiDetected: true,
          important: true,
          text: "ターゲットはまず大学生に絞りたいです！講義の課題やゼミの締切がバラバラで管理しづらいっていう声が多いので、開いてすぐ今日やるべきことが見えるシンプルなUIにしたいです。"
        },
        {
          id: "m2",
          speaker: "b",
          time: "10:33",
          category: "課題",
          aiDetected: false,
          important: false,
          text: "確かに大学生向けは分かりやすいね。ただ、スマホ標準のメモアプリやカレンダーと何が違うのかが弱いと、わざわざ新しいアプリを入れてもらえないかも。"
        },
        {
          id: "m3",
          speaker: "c",
          time: "10:35",
          category: "アイデア",
          aiDetected: true,
          important: true,
          text: "そこなんだけど、授業のシラバスやグループ会議の会話から『誰が・いつまでに・何をするか』をAIが自動で抜き出してタスクリスト化できたら大きな差別化にならないかな？"
        },
        {
          id: "m4",
          speaker: "d",
          time: "10:37",
          category: "雑談・脱線",
          aiDetected: true,
          important: true,
          text: "（笑）うわ、それめっちゃ助かる！てか昨日課題やりながら深夜に食べた駅前の限定ラーメンが美味しすぎて、今日ちょっと寝不足なんだよね！みんなテスト期間どうやって乗り切ってる？"
        },
        {
          id: "m5",
          speaker: "a",
          time: "10:39",
          category: "課題",
          aiDetected: false,
          important: false,
          text: "テスト期間は本当大変だよね（笑）。話を戻すと、AI機能を画面に詰め込みすぎるとボタンだらけになって、かえって直感的に使えなくなるリスクもありそうだよね。"
        },
        {
          id: "m6",
          speaker: "b",
          time: "10:42",
          category: "アイデア",
          aiDetected: true,
          important: true,
          text: "だったら、普段のホーム画面は『今日やる3タスク』だけを大きく表示して、詳しいAI要約や会議ログはタブで切り替える設計にしよう！それならシンプルさと高機能を両立できるよ。"
        },
        {
          id: "m7",
          speaker: "c",
          time: "10:45",
          category: "課題",
          aiDetected: false,
          important: false,
          text: "あと価格設定も大事だよね。学生向けなら個人利用は基本無料にして、ゼミやサークルで使えるチーム共有プランだけ月額ワンコインくらいに抑えたいところ。"
        },
        {
          id: "m8",
          speaker: "d",
          time: "10:48",
          category: "決定事項",
          aiDetected: true,
          important: true,
          text: "いいね！じゃあターゲットは『ゼミやグループワークが多い大学生』に決定して、UIは『今日やる3タスク中心のシンプル設計＋会話からの自動タスク抽出』でいこう！"
        },
        {
          id: "m9",
          speaker: "a",
          time: "10:51",
          category: "決定事項",
          aiDetected: false,
          important: false,
          text: "価格モデルも『基本無料＋チーム共有は月額500円』を第一案にしよう。次回までに各自でトップ画面のラフ案を1枚ずつ持ち寄ることでOK？"
        },
        {
          id: "m10",
          speaker: "b",
          time: "10:53",
          category: "決定事項",
          aiDetected: false,
          important: false,
          text: "了解！AIが自動抽出した重要ポイントに、最後は自分たちでチェックを調整して今日の議事録を確定しよう。"
        }
      ],
      minutes: [
        {
          title: "アイデア",
          summary: "大学生をターゲットに絞り、ホーム画面は『今日やる3タスク』中心のシンプルUIを採用。グループ会話やシラバスからAIがタスクを自動抽出する機能で既存アプリと差別化する。",
          msgIds: ["m1", "m3", "m6"]
        },
        {
          title: "課題",
          summary: "①標準カレンダー・メモアプリとの明確な差別化、②多機能化による画面の複雑化防止、③学生でも負担なく使える価格設定の3点。",
          msgIds: ["m2", "m5", "m7"]
        },
        {
          title: "決定事項",
          summary: "ターゲットを『ゼミ・グループワークが多い大学生』に確定。基本無料＋チーム共有月額500円のプランを軸に、次回までに各自が画面ラフ案を1枚作成する。",
          msgIds: ["m8", "m9", "m10"]
        }
      ],
      keywords: [
        { word: "シンプルUI", count: 18, rank: "main" },
        { word: "今日やる3タスク", count: 15, rank: "sub a" },
        { word: "自動タスク抽出", count: 14, rank: "sub b" },
        { word: "大学生ターゲット", count: 12, rank: "sub c" },
        { word: "月額500円共有", count: 10, rank: "sub d" },
        { word: "会話テンポ", count: 8, rank: "small e" },
        { word: "画面ラフ案", count: 7, rank: "small f" },
        { word: "シラバス連携", count: 6, rank: "small g" }
      ]
    },

    seminar: {
      date: "DECEMBER 03, 2026 · 14:00 - 14:25",
      title: "地域活性化イベントの企画ゼミ（商店街コラボ）",
      duration: "24:45",
      speakers: {
        a: "Haruka（井上）",
        b: "Ren（小林）",
        c: "Nao（渡辺）",
        d: "Daiki（加藤）"
      },
      chartLabels: ["14:01（企画提案）", "14:12（運営・予算議論）", "14:22（役割決定）"],
      bars: [
        { height: 32, time: "14:01", targetMsg: "m1" },
        { height: 88, time: "14:02", targetMsg: "m1" },
        { height: 46, time: "14:04", targetMsg: "m2" },
        { height: 56, time: "14:05", targetMsg: "m2" },
        { height: 92, time: "14:07", targetMsg: "m3" },
        { height: 70, time: "14:08", targetMsg: "m3" },
        { height: 84, time: "14:10", targetMsg: "m4" },
        { height: 44, time: "14:12", targetMsg: "m5" },
        { height: 54, time: "14:13", targetMsg: "m5" },
        { height: 76, time: "14:14", targetMsg: "m6" },
        { height: 95, time: "14:15", targetMsg: "m6" },
        { height: 62, time: "14:16", targetMsg: "m6" },
        { height: 48, time: "14:18", targetMsg: "m7" },
        { height: 60, time: "14:18", targetMsg: "m7" },
        { height: 90, time: "14:20", targetMsg: "m8" },
        { height: 72, time: "14:20", targetMsg: "m8" },
        { height: 58, time: "14:21", targetMsg: "m9" },
        { height: 46, time: "14:22", targetMsg: "m10" }
      ],
      messages: [
        {
          id: "m1",
          speaker: "a",
          time: "14:02",
          category: "アイデア",
          aiDetected: true,
          important: true,
          text: "大学近くの商店街の空き店舗を活用して、地元の職人さんと大学生が一緒に教える『体験型モノづくりワークショップ』を企画するのはどうかな？"
        },
        {
          id: "m2",
          speaker: "b",
          time: "14:04",
          category: "課題",
          aiDetected: false,
          important: false,
          text: "商店街コラボは地域活性化っぽくてすごく良いね！ただ、平日はみんな講義があるから、運営スタッフの人数をどう確保するかが課題になりそう。"
        },
        {
          id: "m3",
          speaker: "c",
          time: "14:07",
          category: "アイデア",
          aiDetected: true,
          important: true,
          text: "開催日を土曜日の10時〜16時だけに絞って、Instagramのフォームから事前予約制にすれば、当日の混雑も防げてゼミ生6人でも十分回せると思う！"
        },
        {
          id: "m4",
          speaker: "d",
          time: "14:10",
          category: "雑談・脱線",
          aiDetected: true,
          important: true,
          text: "あ、商店街といえば駅前のパン屋の焼き立てメロンパンめっちゃ美味しいよね！今度ゼミ終わりにみんなで買いに行こうよ！"
        },
        {
          id: "m5",
          speaker: "a",
          time: "14:12",
          category: "課題",
          aiDetected: false,
          important: false,
          text: "メロンパン今度行こう（笑）。あと現実的な課題として、材料費やチラシ印刷代がゼミの研究活動予算（上限3万円）に収まるかも確認が必要だよね。"
        },
        {
          id: "m6",
          speaker: "b",
          time: "14:15",
          category: "アイデア",
          aiDetected: true,
          important: true,
          text: "それなら参加者から材料費として500円だけワンコインでいただいて、空き店舗の会場費は商店街組合の地域貢献枠で無料貸出を相談してみるのはどうかな？"
        },
        {
          id: "m7",
          speaker: "c",
          time: "14:18",
          category: "アイデア",
          aiDetected: false,
          important: false,
          text: "広報面では、紙のチラシを商店街に置くのに加えて、準備風景を15秒のリール動画にして大学のサークル界隈にも拡散したいね！"
        },
        {
          id: "m8",
          speaker: "d",
          time: "14:20",
          category: "決定事項",
          aiDetected: true,
          important: true,
          text: "話がまとまってきたね！企画の軸は『土曜開催・Instagram事前予約制・参加費500円の体験ワークショップ』に決定しよう！"
        },
        {
          id: "m9",
          speaker: "a",
          time: "14:21",
          category: "決定事項",
          aiDetected: false,
          important: false,
          text: "じゃあ来週のゼミまでに、HarukaとRenで『予算見積書』、NaoとDaikiで『商店街組合への企画提案スライド』を分担して作成しよう！"
        },
        {
          id: "m10",
          speaker: "b",
          time: "14:22",
          category: "決定事項",
          aiDetected: false,
          important: false,
          text: "了解！今日の重要ポイントまとめをゼミのグループチャットに共有して、それぞれ作業を進めよう。"
        }
      ],
      minutes: [
        {
          title: "アイデア",
          summary: "商店街の空き店舗を活用した『体験型モノづくりワークショップ』を企画。土曜限定・Instagram事前予約制で少人数運営を実現し、参加費500円＋組合協力で予算を抑える。",
          msgIds: ["m1", "m3", "m6", "m7"]
        },
        {
          title: "課題",
          summary: "①平日講義と重ならない運営シフトの確保、②材料費・印刷代をゼミ予算3万円以内に収める資金設計の2点。",
          msgIds: ["m2", "m5"]
        },
        {
          title: "決定事項",
          summary: "『土曜開催・Instagram事前予約制・参加費500円』で企画確定。次回までに2人1組で『予算見積書』と『商店街組合への提案スライド』を作成する。",
          msgIds: ["m8", "m9", "m10"]
        }
      ],
      keywords: [
        { word: "体験ワークショップ", count: 19, rank: "main" },
        { word: "Instagram事前予約", count: 15, rank: "sub a" },
        { word: "商店街コラボ", count: 13, rank: "sub b" },
        { word: "参加費500円", count: 11, rank: "sub c" },
        { word: "土曜限定開催", count: 9, rank: "sub d" },
        { word: "予算3万円以内", count: 8, rank: "small e" },
        { word: "空き店舗活用", count: 7, rank: "small f" },
        { word: "リール動画広報", count: 6, rank: "small g" }
      ]
    }
  };

  // ===================================
  // 3. 統合アプリ＆デモの制御（フェイルセーフ対応）
  // ===================================
  let currentSceneKey = "product";
  let currentFilter = "all";

  const appWindow = document.getElementById("mainAppWindow");
  const tabs = appWindow ? appWindow.querySelectorAll(".app-tab") : [];
  const panels = appWindow ? appWindow.querySelectorAll(".app-panel") : [];
  const sceneBtns = appWindow ? appWindow.querySelectorAll(".scene-btn") : [];
  const filterBtns = appWindow ? appWindow.querySelectorAll(".filter") : [];

  function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  function setHTML(id, val) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = val;
  }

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
    tab.addEventListener("click", () => activateTab(tab.dataset.tab));
  });

  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentFilter = btn.dataset.filter;
      applyTranscriptFilter();
    });
  });

  function applyTranscriptFilter() {
    if (!appWindow) return;
    const items = appWindow.querySelectorAll(".app-transcript-item");
    items.forEach(item => {
      const isImportant = item.classList.contains("is-important");
      const isAiDetected = item.dataset.aiDetected === "true";
      if (currentFilter === "all") {
        item.style.display = "flex";
      } else if (currentFilter === "important") {
        item.style.display = isImportant ? "flex" : "none";
      } else if (currentFilter === "ai-detected") {
        item.style.display = isAiDetected ? "flex" : "none";
      }
    });
  }

  function getInitialChar(name) {
    return (name || "?").trim().charAt(0).toUpperCase();
  }

  function syncGraphColors() {
    const scene = scenesData[currentSceneKey];
    const barBtns = document.querySelectorAll("#activityBarsContainer .chart-bar-btn");

    barBtns.forEach(btn => {
      const msgId = btn.dataset.targetMsg;
      const msg = scene.messages.find(m => m.id === msgId);
      const isImportant = Boolean(msg && msg.important);

      btn.classList.toggle("is-important-bar", isImportant);
      btn.dataset.tooltip = isImportant
        ? `${btn.dataset.time} の重要発言へ移動（緑色表示中）`
        : `${btn.dataset.time} の発言へ移動`;
    });
  }

  function renderScene(sceneKey) {
    currentSceneKey = sceneKey;
    const scene = scenesData[sceneKey];
    if (!scene) return;

    setText("meetingDate", scene.date);
    setText("meetingTitle", scene.title);
    setHTML("meetingDuration", `${scene.duration} <small>分</small>`);
    setHTML("totalMsgCount", `${String(scene.messages.length).padStart(2, "0")} <small>発言</small>`);

    if (appWindow) {
      const allFilterBtn = appWindow.querySelector('.filter[data-filter="all"]');
      if (allFilterBtn) allFilterBtn.textContent = `すべて表示 (${scene.messages.length})`;
    }

    // 話者名入力欄の生成
    const inputsContainer = document.getElementById("speakerInputsContainer");
    if (inputsContainer) {
      inputsContainer.innerHTML = "";
      ["a", "b", "c", "d"].forEach(key => {
        const label = document.createElement("label");
        label.innerHTML = `Speaker ${key.toUpperCase()} <input type="text" class="speaker-input" data-speaker="${key}" value="${scene.speakers[key]}">`;
        inputsContainer.appendChild(label);
      });

      inputsContainer.querySelectorAll(".speaker-input").forEach(input => {
        input.addEventListener("input", () => {
          const spKey = input.dataset.speaker;
          const newVal = input.value.trim() || `Speaker ${spKey.toUpperCase()}`;
          scene.speakers[spKey] = newVal;

          if (appWindow) {
            appWindow.querySelectorAll(`[data-speaker-name="${spKey}"]`).forEach(el => {
              el.textContent = newVal;
            });
            appWindow.querySelectorAll(`[data-speaker-avatar="${spKey}"]`).forEach(el => {
              el.textContent = getInitialChar(newVal);
            });
          }
          renderHighlightsAndMinutes();
        });
      });
    }

    // 重要ポイント連動グラフの生成
    const barsContainer = document.getElementById("activityBarsContainer");
    if (barsContainer) {
      barsContainer.innerHTML = "";
      scene.bars.forEach(barData => {
        const barBtn = document.createElement("button");
        barBtn.type = "button";
        barBtn.className = "chart-bar-btn";
        barBtn.style.height = barData.height + "%";
        barBtn.dataset.targetMsg = barData.targetMsg;
        barBtn.dataset.time = barData.time;

        barBtn.addEventListener("click", () => {
          currentFilter = "all";
          filterBtns.forEach(b => b.classList.toggle("active", b.dataset.filter === "all"));
          applyTranscriptFilter();

          const targetItem = appWindow ? appWindow.querySelector(`.app-transcript-item[data-msg-id="${barData.targetMsg}"]`) : null;
          if (targetItem) {
            targetItem.scrollIntoView({ behavior: "smooth", block: "center" });
            targetItem.classList.add("is-jumped");
            setTimeout(() => targetItem.classList.remove("is-jumped"), 2000);
          }
        });
        barsContainer.appendChild(barBtn);
      });
    }

    setHTML("chartLabelsContainer", scene.chartLabels.map(l => `<span>${l}</span>`).join(""));

    // タブ①：10発言リストの生成
    const listContainer = document.getElementById("transcriptListContainer");
    if (listContainer) {
      listContainer.innerHTML = "";

      scene.messages.forEach(msg => {
        const speakerName = scene.speakers[msg.speaker];
        const item = document.createElement("div");
        item.className = "app-transcript-item" + (msg.important ? " is-important" : "");
        item.dataset.msgId = msg.id;
        item.dataset.aiDetected = msg.aiDetected ? "true" : "false";

        item.innerHTML = `
          <span class="speaker-icon" data-speaker-avatar="${msg.speaker}">${getInitialChar(speakerName)}</span>
          <div class="transcript-text">
            <div class="item-meta">
              <b data-speaker-name="${msg.speaker}">${speakerName}</b>
              <time>${msg.time}</time>
              <span class="category-neutral">${msg.category}</span>
              ${msg.aiDetected ? '<span class="ai-signal-pill">🔥 AI音量×テンポ検知</span>' : ''}
            </div>
            <p>${msg.text}</p>
            <label class="check-label">
              <input type="checkbox" ${msg.important ? "checked" : ""}>
              <span>${msg.important ? "重要ポイント（枠＆グラフが緑色・重要でなければ外す）" : "重要ポイントに追加（枠＆グラフを緑色にする）"}</span>
            </label>
          </div>
        `;

        const checkbox = item.querySelector('input[type="checkbox"]');
        const labelText = item.querySelector(".check-label span");

        checkbox.addEventListener("change", () => {
          msg.important = checkbox.checked;
          item.classList.toggle("is-important", msg.important);
          labelText.textContent = msg.important
            ? "重要ポイント（枠＆グラフが緑色・重要でなければ外す）"
            : "重要ポイントに追加（枠＆グラフを緑色にする）";

          syncGraphColors();
          applyTranscriptFilter();
          renderHighlightsAndMinutes();
        });

        listContainer.appendChild(item);
      });
    }

    // タブ③：キーワード傾向の生成
    setHTML(
      "keywordCloudContainer",
      scene.keywords
        .map(k => `<span class="keyword keyword-${k.rank.split(" ").join(" keyword-")}">${k.word}</span>`)
        .join("")
    );

    setHTML(
      "keywordRankingContainer",
      `<strong>頻出キーフレーズランキング（相槌・フィラー除外）</strong>` +
        scene.keywords.slice(0, 4).map(k => `<div><span>${k.word}</span><b>${k.count}回</b></div>`).join("")
    );

    syncGraphColors();
    applyTranscriptFilter();
    renderHighlightsAndMinutes();
  }

  // タブ②：重要ポイントまとめ ＆ カテゴリ別自動議事録
  function renderHighlightsAndMinutes() {
    const scene = scenesData[currentSceneKey];
    const importantMsgs = scene.messages.filter(m => m.important);

    const countStr = String(importantMsgs.length).padStart(2, "0");
    setHTML("checkedCountDisplay", `${countStr} <small>件</small>`);
    setText("tabHighlightBadge", importantMsgs.length);
    setText("summaryCountText", importantMsgs.length);
    setText("editStatus", `現在 ${importantMsgs.length} 件の重要ポイントを選択中（グラフ・議事録と連動）`);

    // 1) 重要ポイントまとめ一覧
    const summaryList = document.getElementById("highlightSummaryList");
    if (summaryList) {
      if (importantMsgs.length === 0) {
        summaryList.innerHTML = `<div class="empty-highlight-msg">現在チェックされている重要ポイントはありません。「① 議論ログ・重要グラフ」でチェックを入れると、ここに自動でまとまります。</div>`;
      } else {
        summaryList.innerHTML = importantMsgs.map(msg => `
          <div class="summary-point-card">
            <div class="summary-point-body">
              <div class="summary-point-meta">
                <b>${scene.speakers[msg.speaker]}</b>
                <time>${msg.time}</time>
                <span class="category-neutral">${msg.category}</span>
                ${msg.aiDetected ? '<span class="ai-signal-pill">🔥 AI音量×テンポ検知</span>' : '<span class="category-neutral">✓ 重要チェック済</span>'}
              </div>
              <p>${msg.text}</p>
            </div>
            <button type="button" class="uncheck-mini-btn" data-uncheck-id="${msg.id}">解除する</button>
          </div>
        `).join("");

        summaryList.querySelectorAll(".uncheck-mini-btn").forEach(btn => {
          btn.addEventListener("click", () => {
            const targetId = btn.dataset.uncheckId;
            const targetMsg = scene.messages.find(m => m.id === targetId);
            if (!targetMsg) return;

            targetMsg.important = false;
            const itemEl = appWindow ? appWindow.querySelector(`.app-transcript-item[data-msg-id="${targetId}"]`) : null;
            if (itemEl) {
              itemEl.classList.remove("is-important");
              const cb = itemEl.querySelector('input[type="checkbox"]');
              const lbl = itemEl.querySelector(".check-label span");
              if (cb) cb.checked = false;
              if (lbl) lbl.textContent = "重要ポイントに追加（枠＆グラフを緑色にする）";
            }
            syncGraphColors();
            applyTranscriptFilter();
            renderHighlightsAndMinutes();
          });
        });
      }
    }

    // 2) カテゴリ別の自動議事録（アイデア・課題・決定事項と元の会話ログ）
    const minutesContainer = document.getElementById("minutesCardsContainer");
    if (minutesContainer) {
      minutesContainer.innerHTML = "";

      scene.minutes.forEach(min => {
        const relatedMsgs = min.msgIds.map(id => scene.messages.find(m => m.id === id)).filter(Boolean);
        const importantInCat = relatedMsgs.filter(m => m.important).length;

        const card = document.createElement("div");
        card.className = "minutes-card is-open";
        card.innerHTML = `
          <div class="minutes-header-row">
            <div class="minutes-heading">
              <strong>${min.title}</strong>
              <span class="minutes-count">関連発言 ${relatedMsgs.length}件</span>
              ${importantInCat > 0 ? `<span class="minutes-important-badge">★ 重要反映 ${importantInCat}件</span>` : ""}
            </div>
            <button type="button" class="minutes-toggle-btn" aria-expanded="true">
              <span>元の会話ログ</span>
              <i class="toggle-caret">▾</i>
            </button>
          </div>
          <p class="minutes-summary">${min.summary}</p>
          <div class="minutes-dialogue-list">
            ${relatedMsgs.map(m => `
              <div class="minutes-dialogue-item ${m.important ? "is-important-dialogue" : ""}">
                <div class="dialogue-meta">
                  <b>${scene.speakers[m.speaker]}</b>
                  <time>${m.time}</time>
                  ${m.important ? '<span class="dialogue-imp-tag">★ 重要ポイント反映中</span>' : ""}
                </div>
                <p>${m.text}</p>
              </div>
            `).join("")}
          </div>
        `;

        const toggleBtn = card.querySelector(".minutes-toggle-btn");
        const dialogueList = card.querySelector(".minutes-dialogue-list");
        toggleBtn.addEventListener("click", () => {
          const nowOpen = card.classList.toggle("is-open");
          toggleBtn.setAttribute("aria-expanded", nowOpen ? "true" : "false");
          dialogueList.hidden = !nowOpen;
        });

        minutesContainer.appendChild(card);
      });
    }
  }

  sceneBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      sceneBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderScene(btn.dataset.scene);
    });
  });

  renderScene("product");

  // ===================================
  // 4. Zoom風フローティング・リアクション演出
  // ===================================
  let zoomStage = document.getElementById("zoomReactionStage");
  if (!zoomStage) {
    zoomStage = document.createElement("div");
    zoomStage.id = "zoomReactionStage";
    zoomStage.className = "zoom-reaction-stage";
    document.body.appendChild(zoomStage);
  }

  function spawnZoomReactions(emoji, labelText = "", burstCount = 6) {
    for (let i = 0; i < burstCount; i++) {
      setTimeout(() => {
        const bubble = document.createElement("div");
        bubble.className = "zoom-float-bubble";

        const startLeft = 20 + Math.random() * 60;
        const driftMid = (Math.random() - 0.5) * 60;
        const driftEnd = (Math.random() - 0.5) * 90;
        const driftFinal = (Math.random() - 0.5) * 70;
        const dur = 2.4 + Math.random() * 0.8;
        const size = 32 + Math.floor(Math.random() * 14);

        bubble.style.left = `${startLeft}%`;
        bubble.style.setProperty("--drift-mid", `${driftMid}px`);
        bubble.style.setProperty("--drift-end", `${driftEnd}px`);
        bubble.style.setProperty("--drift-final", `${driftFinal}px`);
        bubble.style.setProperty("--dur", `${dur}s`);
        bubble.style.setProperty("--emoji-size", `${size}px`);

        if (i === 0 && labelText) {
          bubble.innerHTML = `<span class="zoom-float-emoji">${emoji}</span><span class="zoom-float-pill">${labelText}</span>`;
        } else {
          bubble.innerHTML = `<span class="zoom-float-emoji">${emoji}</span>`;
        }

        zoomStage.appendChild(bubble);
        setTimeout(() => bubble.remove(), dur * 1000 + 150);
      }, i * 100);
    }
  }

  // ===================================
  // 5. リアクションボタン＆即時反映コメントボード
  // ===================================
  const reactButtons = document.querySelectorAll(".react-btn");

  function updateTotalReactionBadge() {
    let sum = 0;
    reactButtons.forEach(btn => {
      const key = btn.dataset.react;
      const countEl = document.getElementById(`count-${key}`);
      sum += parseInt(countEl ? countEl.textContent : "0", 10) || 0;
    });
    setText("totalReactionCount", `総リアクション数：${sum}回`);
  }

  reactButtons.forEach(btn => {
    const key = btn.dataset.react;
    const emoji = btn.dataset.emoji || "👍";
    const label = btn.dataset.label || "";
    const countEl = document.getElementById(`count-${key}`);

    const savedCount = localStorage.getItem(`meet_react_v3_${key}`);
    const savedActive = localStorage.getItem(`meet_react_v3_active_${key}`);

    if (savedCount && countEl) countEl.textContent = savedCount;
    if (savedActive === "true") btn.classList.add("is-reacted");

    btn.addEventListener("click", () => {
      btn.classList.add("is-reacted");
      if (countEl) {
        const current = (parseInt(countEl.textContent, 10) || 0) + 1;
        countEl.textContent = current;
        localStorage.setItem(`meet_react_v3_${key}`, current);
      }
      localStorage.setItem(`meet_react_v3_active_${key}`, "true");

      updateTotalReactionBadge();
      spawnZoomReactions(emoji, label, 6);
    });
  });

  updateTotalReactionBadge();

  const defaultComments = [
    {
      id: "c1",
      name: "国際デザイン経営学科 2年",
      tag: "👍 いいね・応援",
      time: "今日 10:15",
      likes: 4,
      isNew: false,
      text: "「人間が考える時間を残す」というコンセプトがすごく共感できます！チェックした発言の枠ごと緑になるのが見やすいです。"
    },
    {
      id: "c2",
      name: "ゼミ発表メンバー",
      tag: "💡 使ってみたいシーン",
      time: "今日 10:02",
      likes: 3,
      isNew: false,
      text: "ラーメンやメロンパンの雑談で盛り上がった箇所のチェックを外すと、グラフの色も議事録も連動して更新されるのが納得感あります！"
    },
    {
      id: "c3",
      name: "匿名ユーザー",
      tag: "💬 改善アイデア・質問",
      time: "昨日 18:40",
      likes: 2,
      isNew: false,
      text: "10発言の対話例があると実際のゼミの雰囲気がイメージしやすいですね。話者名を後から変えられるのもリアルで良いです。"
    }
  ];

  function loadComments() {
    try {
      const stored = JSON.parse(localStorage.getItem("meet_lp_comments_v3"));
      return Array.isArray(stored) && stored.length > 0 ? stored : defaultComments;
    } catch {
      return defaultComments;
    }
  }

  function saveComments(list) {
    try {
      localStorage.setItem("meet_lp_comments_v3", JSON.stringify(list));
    } catch {
      // ストレージ制限時も画面上には反映
    }
  }

  function renderComments() {
    const comments = loadComments();
    const listEl = document.getElementById("commentList");
    setText("commentTotalLabel", `${comments.length}件`);

    if (!listEl) return;

    listEl.innerHTML = comments.map(c => `
      <div class="comment-card ${c.isNew ? "is-new-comment" : ""}">
        <div class="comment-card-meta">
          <div class="comment-author-wrap">
            <strong>${c.name || "匿名ユーザー"}</strong>
            <span class="comment-time">${c.time || ""}</span>
            ${c.isNew ? '<span class="new-badge">NEW · たった今</span>' : ""}
          </div>
          <span class="comment-tag">${c.tag}</span>
        </div>
        <p>${c.text}</p>
        <button type="button" class="comment-like-btn" data-comment-id="${c.id}">♥ いいね (${c.likes || 0})</button>
      </div>
    `).join("");

    listEl.querySelectorAll(".comment-like-btn").forEach(likeBtn => {
      likeBtn.addEventListener("click", () => {
        const targetId = likeBtn.dataset.commentId;
        const updated = loadComments().map(item => {
          if (item.id === targetId) {
            return { ...item, likes: (item.likes || 0) + 1 };
          }
          return item;
        });
        saveComments(updated);
        renderComments();
        spawnZoomReactions("♥", "メッセージにいいね！", 4);
      });
    });
  }

  const feedbackForm = document.getElementById("feedbackForm");
  const submitToast = document.getElementById("submitToast");

  if (feedbackForm) {
    feedbackForm.addEventListener("submit", e => {
      e.preventDefault();
      const nameInput = document.getElementById("visitorName");
      const tagInput = document.getElementById("visitorTag");
      const commentInput = document.getElementById("visitorComment");

      const text = commentInput ? commentInput.value.trim() : "";
      if (!text) return;

      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

      const previous = loadComments().map(item => ({ ...item, isNew: false }));
      const newEntry = {
        id: "c_" + Date.now(),
        name: (nameInput && nameInput.value.trim()) || "匿名ユーザー",
        tag: (tagInput && tagInput.value) || "👍 いいね・応援",
        time: `今日 ${timeStr}`,
        likes: 1,
        isNew: true,
        text
      };

      const updated = [newEntry, ...previous];
      saveComments(updated);

      if (commentInput) commentInput.value = "";
      renderComments();

      const listEl = document.getElementById("commentList");
      if (listEl) listEl.scrollTop = 0;

      if (submitToast) {
        submitToast.textContent = "✓ メッセージを投稿しました！右の一覧の一番上に反映されています。";
      }

      spawnZoomReactions("💬", "メッセージ投稿ありがとう！", 7);
    });
  }

  renderComments();

  // ===================================
  // 6. スクロール時のセクション表示アニメーション
  // ===================================
  const revealSections = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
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
  } else {
    revealSections.forEach(section => section.classList.add("is-visible"));
  }
});