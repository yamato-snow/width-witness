# Width Witness

[English](README.md)

375pxと430pxでは画面に収まるのに、途中の幅でだけ横スクロールが出るのが今回の例です。Width Witnessは手元のHTMLを1pxずつ検査し、崩れた幅とその隣の幅をPlaywrightのテストに残します。

![400〜415pxで横にはみ出し、399pxと416pxでは収まっています](docs/before.png)

## サンプルで確かめる

必要なものはNode.js 20以上とnpmです。次の例はmacOSやLinuxのシェルで実行できます。

```sh
git clone https://github.com/yamato-snow/width-witness.git
cd width-witness
npm ci
npx playwright install --only-shell chromium
npm run scan -- examples/broken.html --out artifacts/before
```

最後のコマンドは横にはみ出す幅を検出するため、終了コードは1です。ブラウザで `artifacts/before/index.html` を開いてください。

[サンプル](examples/broken.html)では幅200pxのカード2枚の間に16pxの余白があるため、2列にするには416px必要です。400pxで2列に切り替えると、400〜415pxの間だけ横にはみ出します。

## 同じテストで修正を確かめる

```sh
WW_TARGET=examples/broken.html npx playwright test -c artifacts/before
WW_TARGET=examples/fixed.html npx playwright test -c artifacts/before
npm run scan -- examples/fixed.html --out artifacts/after
```

画面を表示するとスクロールバーで幅が変わることがあるため、既定のヘッドレスモードを使います。

最初のテストは399pxと416pxで通り、400pxと415pxで失敗します。[修正版](examples/fixed.html)で変更したのは2列に切り替える幅だけです。同じテストが4件とも通り、375〜430pxの56通りを測り直しても横にはみ出しません。

![修正後は56通りすべてで画面に収まっています](docs/after.png)

Gitの管理対象外にあるテストも検出できるよう、`-c` で出力先を指定しています。PowerShellでは先に `$env:WW_TARGET = 'examples/fixed.html'` のように対象を指定してから、`npx playwright test -c artifacts/before` を実行してください。

## 自分のページを検査する

```sh
npm run scan -- ./page.html --from 320 --to 768 --height 800 --out artifacts/home
```

- 幅の初期値は375〜430px、高さは560pxです。各寸法は100〜3840の整数で指定し、両端を含めて検査します。
- 出力先の初期値は `width-witness-report` です。上書きを避けるため、毎回新しいディレクトリ名を指定してください。
- 終了コードは、問題がなければ0、横にはみ出せば1、入力や実行のエラーは2です。中断後の出力には一部のファイルしかない場合があります。

| ファイル | 内容 |
| --- | --- |
| `index.html` とPNG | 検査した幅を帯で示し、選んだ幅のうち先頭32件までの画像を表示します。 |
| `results.json` | 各幅の測定値、はみ出す区間とその最大値、テストに使う幅を記録します。 |
| `width.spec.mjs` | 区間の両端と範囲内で隣り合う正常な幅を検査します。すべて正常なら指定範囲の両端を使います。 |

テストを残すには、生成したファイルをPlaywrightのテスト用ディレクトリにコピーし、実行場所を基準にHTMLのパスを `WW_TARGET` に指定します。ほかの幅で新たに起こる問題を探すときは、範囲全体を測り直してください。

## 検査の範囲

対象は、デスクトップ版Chromiumの標準モードで開ける、信頼できる手元の静的HTMLです。スキャン中は同じページの幅を変え、生成したテストでは毎回ページを開き直します。判定はフォントの読み込み後に `document.documentElement.scrollWidth` が `clientWidth` を超えるかどうかです。

ページ内のJavaScriptを無効にしてオフラインで動かすため、画像やCSSも手元に置いてください。動的な画面、アニメーション、遅延読み込み、スマホ実機の再現、要素内のスクロールや文字の見切れ、原因の特定は対象外です。画像にはページ上部が写るので、共有前に内容を確かめ、非公開の入力や出力はGitの管理対象から外してください。

CLIと生成テストの動作は `npm test` で検証できます。

## 開発への参加とライセンス

[変更の提案方法](CONTRIBUTING.md)と[MITライセンス](LICENSE)を参照してください。脆弱性を見つけた場合は[非公開の窓口](SECURITY.md)から報告できます。
