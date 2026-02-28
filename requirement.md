# 機能要件
* TypeScriptで実装すること
* appacheのアクセスログを解析して時間単位でアクセス数を集計する機能を実装する
* appacheのアクセスログ形式はcombined形式とする
* アクセスログファイルはコマンドライン引数で指定する
* 時間単位は1時間とする
* IPアドレス毎のアクセス数と、URI毎のアクセス数を集計できる。集計対象はコマンドライン引数で指定する
* CLIツールとして実装すること

## URIの同値性
URIのクエリパラメータ部分（?以後）はパラメータの値は削除して、パラメータ名をアルファベット順に並び替えて、URIのPATH部分（?より前）に結合してから同値性を判定する。
例）

|URI1|URI2|同値性判定結果|
|----|----|------------|
|/aaa/bbb/ccc/             |/aaa/bbb/ccc/             |同値である|
|/aaa/bbb/ccc.php?x=10&y=20|/aaa/bbb/ccc.php?x=10&y=20|同値である|
|/aaa/bbb/ccc.php?x=a&y=b  |/aaa/bbb/ccc.php?y=c&x=d  |同値である|
|/aaa/bbb/ccc.php?x=10&y=20|/aaa/bbb/ccc.php?y=10&x=20|同値である|
|/aaa/bbb/ccc.php?x=10&y=20|/aaa/bbb/ccc.php?x=10     |同値ではない|
|/aaa/bbb/ccc.php?x=10&y=20|/aaa/bbb/ccc.php?x=10&z=20|同値ではない|
|/aaa/bbb/ccc.php?x=10&y=20|/aaa/bbb/ddd.php?x=10&y=20|同値ではない|

## 出力形式
* JSON形式で出力する。
* 時刻の形式はMM-DD hh:mm
* IPアドレスごとに集計する場合はkeyはIPアドレスとする
* URI毎に集計する場合はkeyはURIとする。ただしURIの同値性に従って変更した後のURIとする
* アクセスがない時刻の場合は空の配列とする

```
[
    時刻: [
        {
            key: 件数
        },
        {
            key: 件数
        }
    ],
    時刻: [
        {
            key: 件数
        },
        {
            key: 件数
        }
    ]
]
```