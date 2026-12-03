require('dotenv').config();
const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');

if (!process.env.DEEPGRAM_API_KEY) {
    console.error('【エラー】.env から DEEPGRAM_API_KEY が読み込めていません。');
    process.exit(1);
}

const app = express();
app.use(cors());

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

wss.on('connection', (ws) => {
    console.log('1. 画面側が接続しました');

    // 16kHz 生PCM音声（linear16）を受信するURL設定
    const dgUrl =
        'wss://api.deepgram.com/v1/listen?model=nova-3&language=ja&smart_format=true&diarize=true&interim_results=true&utterance_end_ms=1000&encoding=linear16&sample_rate=16000&channels=1';

    const dgSocket = new WebSocket(dgUrl, {
        headers: {
            Authorization: `Token ${process.env.DEEPGRAM_API_KEY}`,
        },
    });

    dgSocket.on('open', () => {
        console.log('2. Deepgram リアルタイム接続完了（音声待機中）');
    });

    dgSocket.on('message', (rawMsg) => {
        try {
            const data = JSON.parse(rawMsg.toString());
            const alternative = data.channel?.alternatives?.[0];
            if (!alternative || !alternative.transcript) return;

            console.log('★文字起こし受信:', alternative.transcript);

            const words = alternative.words || [];
            const speakerNum =
                words.length > 0 && words[0].speaker !== undefined ? words[0].speaker : 0;
            const speakerLabel = String.fromCharCode(65 + speakerNum);
            const startMs = words.length > 0 ? Math.round(words[0].start * 1000) : 0;
            const endMs =
                words.length > 0 ? Math.round(words[words.length - 1].end * 1000) : 0;

            if (ws.readyState === WebSocket.OPEN) {
                ws.send(
                    JSON.stringify({
                        success: true,
                        is_final: Boolean(data.is_final),
                        utterance: {
                            speaker: speakerLabel,
                            text: alternative.transcript,
                            start: startMs,
                            end: endMs,
                        },
                    })
                );
            }
        } catch (e) {
            console.error('解析エラー:', e);
        }
    });

    dgSocket.on('error', (err) => {
        console.error('Deepgramエラー:', err.message);
    });

    dgSocket.on('close', (code, reason) => {
        console.log(`Deepgram接続終了 (code: ${code}, reason: ${reason.toString()})`);
    });

    let packetCount = 0;
    ws.on('message', (audioData) => {
        if (dgSocket.readyState === WebSocket.OPEN) {
            dgSocket.send(Buffer.from(audioData));
            packetCount++;
            if (packetCount === 1) {
                console.log('3. ブラウザからの音声データ受信を確認しました');
            }
        }
    });

    ws.on('close', () => {
        console.log('画面側が切断しました');
        if (dgSocket.readyState === WebSocket.OPEN) {
            dgSocket.close();
        }
    });
});

const port = 3000;
server.listen(port, () => {
    console.log(`リアルタイムサーバー起動中: ws://localhost:${port}`);
});