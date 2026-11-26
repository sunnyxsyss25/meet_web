
const home = document.getElementById("home");
const recording = document.getElementById("recording");

const newRecord = document.getElementById("newRecord");
const backHome = document.getElementById("backHome");

const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");

const statusText = document.getElementById("status");
const timerText = document.getElementById("timer");
const waveform = document.getElementById("waveform");
const downloadLink = document.getElementById("downloadLink");
const transcript = document.getElementById("transcript");

let mediaRecorder;
let audioChunks = [];
let timerInterval;
let seconds = 0;

// 文字起こし用
let recognition;
let finalTranscript = "";

// ホーム画面から録音画面へ
newRecord.addEventListener("click", () => {
    home.hidden = true;
    recording.hidden = false;
});

// 録音画面からホーム画面へ
backHome.addEventListener("click", () => {
    if (mediaRecorder && mediaRecorder.state === "recording") {
        alert("録音を停止してから戻ってください。");
        return;
    }

    recording.hidden = true;
    home.hidden = false;
});

// 文字起こしを画面に表示
function showTranscript(interimText = "") {
    transcript.replaceChildren();

    if (!finalTranscript && !interimText) {
        const message = document.createElement("p");
        message.className = "muted";
        message.textContent = "音声を認識しています...";
        transcript.appendChild(message);
        return;
    }

    if (finalTranscript) {
        const finalLine = document.createElement("p");
        finalLine.textContent = finalTranscript;
        transcript.appendChild(finalLine);
    }

    if (interimText) {
        const interimLine = document.createElement("p");
        interimLine.className = "interim";
        interimLine.textContent = interimText;
        transcript.appendChild(interimLine);
    }
}

// 録音開始
startBtn.addEventListener("click", async () => {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            audio: true
        });

        audioChunks = [];
        finalTranscript = "";
        showTranscript();

        let options = {};

        if (MediaRecorder.isTypeSupported("audio/webm")) {
            options.mimeType = "audio/webm";
        }

        mediaRecorder = new MediaRecorder(stream, options);

        mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                audioChunks.push(event.data);
            }
        };

        mediaRecorder.onstop = () => {
            const audioBlob = new Blob(audioChunks, {
                type: mediaRecorder.mimeType || "audio/webm"
            });

            const audioURL = URL.createObjectURL(audioBlob);

            downloadLink.href = audioURL;
            downloadLink.download = "meeting-recording.webm";
            downloadLink.hidden = false;

            stream.getTracks().forEach(track => track.stop());
        };

        mediaRecorder.start();

        seconds = 0;
        timerText.textContent = "00:00";

        startBtn.disabled = true;
        stopBtn.disabled = false;

        statusText.textContent = "録音中...";
        waveform.classList.add("playing");

        downloadLink.hidden = true;

        // タイマー
        timerInterval = setInterval(() => {
            seconds++;

            const minutes = Math.floor(seconds / 60);
            const remainingSeconds = seconds % 60;

            timerText.textContent =
                String(minutes).padStart(2, "0") + ":" +
                String(remainingSeconds).padStart(2, "0");
        }, 1000);

        // Web Speech APIを利用
        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        if (SpeechRecognition) {
            recognition = new SpeechRecognition();

            recognition.lang = "ja-JP";
            recognition.continuous = true;
            recognition.interimResults = true;

            recognition.onresult = (event) => {
                let interimText = "";

                for (
                    let i = event.resultIndex;
                    i < event.results.length;
                    i++
                ) {
                    const text = event.results[i][0].transcript;

                    if (event.results[i].isFinal) {
                        finalTranscript += text + "\n";
                    } else {
                        interimText += text;
                    }
                }

                showTranscript(interimText);
            };

            recognition.onerror = (event) => {
                console.error("文字起こしエラー:", event.error);
            };

            try {
                recognition.start();
            } catch (error) {
                console.error("文字起こしを開始できません:", error);
            }

        } else {
            statusText.textContent =
                "録音中（このブラウザでは文字起こしに対応していません）";
        }

    } catch (error) {
        alert("マイクを使用できませんでした。マイクの許可を確認してください。");
        console.error(error);
    }
});

// 録音停止
stopBtn.addEventListener("click", () => {
    if (mediaRecorder && mediaRecorder.state === "recording") {
        mediaRecorder.stop();

        if (recognition) {
            recognition.stop();
            recognition = null;
        }

        clearInterval(timerInterval);

        startBtn.disabled = false;
        stopBtn.disabled = true;

        statusText.textContent = "録音終了";
        waveform.classList.remove("playing");
    }
});
