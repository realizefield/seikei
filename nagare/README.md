# 流れで覚える政治・経済（高認・共通テスト対策）

世界史版（gamba_seito/sekaishi）のスタイルをもとに、年表と地図を省き、明るい青色にした政経ページです。
解説の1文ごとに図が動き、重要語句がポップで出ます。これまでの seikei01〜36 は変更していません。

- 収録（経済分野の第1弾）：23 需要と供給／24 寡占と物価／25 金融政策／26 財政／27 国民所得／34 円高・円安／35 比較生産費
- 4択は各単元8問（基本4問＋共通テスト類題4問）。類題は新しく作った問題で、過去問そのものではありません。

## 公開
`index.html` だけで動きます。realizefield/seikei の中に `nagare` フォルダーを作って置くと、
https://realizefield.github.io/seikei/nagare/index.html で開けます。

## 音声（四国めたん）
音声ファイルがない間は、端末の読み上げ機能で読みます。
VOICEVOXを起動して「make-audio.bat」をダブルクリックすると audio/ にmp3ができます（Node.js と ffmpeg が必要）。
できた audio フォルダーと index.html を一緒に公開してください。クレジット：VOICEVOX:四国めたん

## 単元の追加
units/seNN.js を足して `node build.js` を実行します。画面の調整は app.html を編集します。

## 共通テスト対策（taisaku.html）
問題は taisaku/*.txt を直して `node taisaku/build.js`。法律の変化は taisaku/laws.txt（2026-12-24時点）。
