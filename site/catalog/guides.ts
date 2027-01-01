/*
 * 使い分け。迷いやすいコンポーネントについて、いつ使い、いつ別のものを使うかを短く書く。
 * [[id]] は、そのコンポーネントのページへのリンクになる（test/catalog.test.ts が、id の有無を確かめる）。
 * entries.ts の points（使うときの決まり）と一緒に、ページの「使い分けと決まり」に並ぶ
 */
export const GUIDES: Record<string, string[]> = {
  "app-frame": [
    "アプリ全体に 1 つだけ置きます。画面の中のまとまりは [[layout]] で作ります。",
    "右のパネルの中身は AsidePanel で足します。ヘッダーの同じボタンで開け閉めします。",
    "ページの中の左の欄は [[side-panel]]、作業する欄の分割は [[splitter]] を使います。",
  ],
  "image-cropper": [
    "元の画像は変えず、範囲だけを保存します。同じ範囲は CroppedImage で出します。",
    "画像を大きく見るだけなら [[image-view]] を使います。",
  ],
  "editable-text": ["1 行の名前は [[inline-edit]]、いくつもの項目をまとめて直すときは [[save-bar]] を使います。"],
  "log-list": [
    "ログや履歴のように、形のそろった行が増える一覧に使います。やり取りは [[message-list]]、値を比べるときは [[data-table]] を使います。",
  ],
  "load-state": ["表は [[data-table]] の loading・error・empty を使います。決まりは同じです。"],
  layout: ["左の一覧と右の中身に分ける画面は、[[list-detail]] を使います。"],
  "list-detail": [
    "開く中身は [[detail-pane]] で作ります。",
    "開いた面が右の列を隠すので、表は大事な列から順に並べます。",
    "いつも両方を見比べる画面は keepDetail にします。面を重ねず、横に並べます。",
    "中身が一時的な補足なら、[[sheet]] で出します。欄を 3 つ以上に分けるときは [[splitter]] です。",
  ],
  "side-panel": [
    "ページの絞り込み・フォルダ・目次に使います。アプリの移動は [[app-frame]] の nav に置きます。",
    "見出しが PageHeader ではない画面では、SidePanelButton を置いた所に、開くボタンが出ます。",
  ],
  "detail-pane": [
    "[[list-detail]] の中か、高さの決まった場所に置きます。",
    "一時的に確かめるだけの中身は [[sheet]] で出します。",
  ],
  splitter: [
    "利用者が大きさを決める作業の画面（編集と仕上がりなど）に使います。",
    "欄を畳めるようにするときは、画面に [[toggle]] を置きます。",
    "一覧から 1 件を読むだけなら [[list-detail]] を使います。",
  ],
  "scene-background": [
    "アプリ全体の雰囲気を決める背景です。アプリのデータや操作とは結び付けません。",
    "既定の lights は輪郭を持たないので、面のふちや区切りの線と混ざりません。画面全体には、これを使います。",
    "ほかの図形は輪郭が線に見えるので、既定でぼかします。輪郭を出すのは、上に何も置かない所だけです。",
    "図形、形、色、速さは、サイトの「テーマと背景」で決めて、コードを写せます。",
    "敷く場所は [[app-frame]] の background です。表や文章は [[layout]] の Panel に載せると、図形が文字の後ろを通りません。",
  ],
  "icon-tile": ["人やチームは [[avatar]]、分類や状態の文字は [[badge]] を使います。"],
  "leave-guard": [
    "保存の操作を画面に置くには [[save-bar]] を使います。",
    "1 件の削除など、押した操作そのものを確かめるには [[confirm-dialog]] を使います。",
  ],
  "save-bar": [
    "変更の保存と取り消しは SaveBar です。登録・書き出しのように、操作が画面ごとに違うときは ActionBar に並べます。",
    "まとめて保存する設定に使います。すぐ反映する設定は [[switch]] で、保存の操作は置きません。",
    "名前 1 つの変更は、[[inline-edit]] でその場で決めます。",
    "選んだものをまとめて操作するときは [[selection-bar]] を使います。",
    "変えた欄が画面に収まらないときは、欄を [[change-mark]] で包み、showsChanges を渡します。",
  ],
  "change-mark": [
    "まとめて保存する設定で、どこを変えたかを示すときに使います。保存の操作は [[save-bar]] です。",
    "変わる前と後の文を見比べるときは [[text-diff]] を使います。",
  ],

  button: [
    "名前を出さない操作は [[icon-button]]、オンとオフを保つ操作は [[toggle]] を使います。",
    "操作が 3 つを超えて場所が足りないときは、[[menu]] にまとめます。",
  ],
  "icon-button": ["意味がアイコンだけで伝わらない操作は、[[button]] で名前を出します。"],
  "copy-button": ["コピーする文を見せるときは、コピーの操作が付いた [[code-block]] を使います。"],
  toggle: [
    "押したままになるボタンです。設定の項目は [[switch]]、後でまとめて送る選択は [[checkbox]] を使います。",
    "並んだ中から 1 つを選ぶときは、[[toggle-group]] を使います。",
  ],
  menu: ["値を選んで残すときは [[select]]、画面や操作を検索して開くときは [[command-menu]] を使います。"],

  input: [
    "1 行の文字に使います。複数行は [[textarea]]、数は [[number-input]] を使います。",
    "いまの値を表示していて、ときどき変えるだけなら [[inline-edit]] を使います。",
  ],
  textarea: ["書いて送る欄は [[composer]] を使います。"],
  "search-input": ["絞り込みや並び順も一緒に置くときは、[[list-toolbar]] を使います。"],
  "search-box": [
    "どの画面からも、種類の違うものをまとめて探すときに使います。いまの一覧の中を絞り込むときは [[search-input]] です。",
    "欄を置く場所がなく、ショートカットで開くときは [[command-menu]] を使います。",
  ],
  "suggest-input": [
    "候補にない値もそのまま使う欄です。候補の中からだけ選ぶときは [[combobox]] を使います。",
    "いくつも付けるときは、[[tag-input]] を使います。",
  ],
  "tag-input": ["数が決まった少ない項目から選ぶときは、[[checkbox]] か [[toggle-group]] の ChipGroup を使います。"],
  "number-input": ["正確な値が要らず、範囲の中の位置で決めるときは [[slider]] を使います。"],
  slider: ["正確な数を入力するときは、[[number-input]] を使います。"],
  "date-input": [
    "1 日を決めるときに使います。開始と終了がある期間は [[date-range-input]] です。",
    "日ごとの件数や予定を見せるのが目的なら、[[calendar]] を画面に置きます。",
  ],
  "date-range-input": ["開始と終了を一緒に決めるときに使います。1 日だけなら [[date-input]] です。"],
  "time-input": ["時刻を決めます。「何分かかるか」のような時間の長さは [[number-input]] を使います。"],
  calendar: [
    "いつも画面に出して、日ごとの印や件数を見せるときに使います。",
    "フォームの項目には、欄から開く [[date-input]] か [[date-range-input]] を使います。",
  ],
  "file-input": [
    "手元のファイルを送るときに使います。登録済みの画像から選ぶときは、[[media-card]] の MediaPicker です。",
    "送った後の処理が長いときは、[[task-list]] に並べます。",
  ],
  select: [
    "候補が 10 件までで、名前を読めば選べるときに使います。10 件を超えるときは [[combobox]] です。",
    "選択肢を並べて見せたいときは [[radio-group]]、短い 2〜4 個なら [[toggle-group]] を使います。",
  ],
  combobox: [
    "候補が多く、文字で絞り込みたいときに使います。10 件までなら [[select]] です。",
    "候補にない値も使うときは [[suggest-input]] を使います。",
  ],
  checkbox: [
    "いくつでも選ぶとき、または同意のように送信と一緒に決めるときに使います。",
    "切り替えた瞬間に反映する設定は [[switch]] を使います。",
  ],
  "radio-group": [
    "選択肢ごとの説明や、選ぶと変わる値を読み比べて、1 つを選ぶときに使います。",
    "場所を取りたくないときは [[select]]、短い名前だけなら [[toggle-group]] を使います。",
  ],
  switch: [
    "切り替えた瞬間に反映する設定に使います。",
    "送信してから反映するときは [[checkbox]]、ツールバーの表示の切り替えは [[toggle]] を使います。",
    "機能ごとの状況も一緒に見せるときは [[switch-card]] を使います。",
  ],
  "switch-card": [
    "いくつもの機能のオンとオフを、状況と一緒に見渡すときに使います。[[layout]] の CardGrid に並べます。",
    "1 つの画面の中の設定は、[[switch]] を PanelRow に置きます。",
  ],
  "toggle-group": [
    "短い 2〜4 個の見せ方や並びを、その場で切り替えます。ChipGroup は、いくつでもオンにできる絞り込みです。",
    "見出しと中身がある切り替えは [[tabs]]、説明が要る選択は [[radio-group]] を使います。",
  ],
  "inline-edit": [
    "いくつもの項目をまとめて直すときは、[[input]] を並べて [[save-bar]] で保存します。",
    "決めた時点で onSave を呼びます。<form> で送る値には使わず、[[input]] を使います。",
  ],
  form: [
    "新しく作る・申し込むときの、まとめて送るフォームに使います。設定の画面は [[layout]] の Panel と PanelRow です。",
    "入力が 3 つ以下なら、分けずに並べます。",
  ],
  field: [
    "設定の行の左に名前を置くときは、[[layout]] の PanelRow を使います。",
    "長い文や候補の多い入力が並ぶ編集の画面では、FieldLayout の side で囲みます。",
  ],

  "list-toolbar": ["検索だけなら [[search-input]] を使います。ビューを名前で残すときは [[saved-views]] を添えます。"],
  "saved-views": ["[[list-toolbar]] の条件を残すために使います。"],
  "selection-bar": [
    "一覧で複数を選んで、まとめて操作するときに使います。[[data-table]] は bulkActions を渡せば、このバーが出ます。",
    "設定の変更を保存するバーは [[save-bar]] です。",
  ],
  "data-table": [
    "列の値を比べるときに使います。1 件を読むだけの一覧は [[list-item]] にします。",
    "画像で見分けるものは、[[media-card]] を並べます。",
  ],
  pressable: [
    "ほかのコンポーネントで足りないときに使います。名前のある画像は [[media-card]]、選ぶ枠と「追加」は [[tile-button]]、一覧の行は [[list-item]] です。",
    "画像を大きく見るだけなら [[image-view]] を使います。",
  ],
  "text-button": [
    "ほかの画面へ移る操作や、文の横に添える操作は、[[button]] の link を使います。",
    "表の行を開くときは、[[data-table]] の onOpen を先に考えます。",
  ],
  "list-item": [
    "行のすぐ下に続きを開くときは expanded を渡します。1 つずつ面で分けて開くなら [[disclosure]] です。",
    "値を列で比べるときは [[data-table]] を使います。",
    "やり取りの本文を全部読ませるときは [[message]] を使います。",
  ],
  pager: [
    "続きを順に読むだけの一覧は、[[scroll-area]] でスクロールします。",
    "ダイアログで 1 件ずつ見るときは、[[dialog]] の sequence を使います。",
  ],
  "command-menu": ["いまの一覧の中を絞り込むときは [[search-input]] を使います。"],
  "drag-move": ["ドラッグできない端末のために、[[move-dialog]] を開く操作も置きます。"],
  "move-dialog": ["その場でつかんで移すには [[drag-move]] を使います。"],
  "group-dialog": ["名前だけを変えるときは [[inline-edit]] で足ります。"],
  "group-delete-dialog": ["中身のないものの削除は [[confirm-dialog]] を使います。"],
  "tree-view": ["いまいる場所を示すときは [[breadcrumbs]] を添えます。"],
  breadcrumbs: ["同じ階層の中の切り替えは [[tabs]] を使います。"],

  avatar: ["機能や分類の印は [[icon-tile]] を使います。"],
  badge: [
    "一覧の上で条件を切り替える操作は、[[toggle-group]] の ChipGroup を使います。",
    "一覧の中の札から絞り込むときは onClick を渡し、多い札は BadgeList でまとめます。",
  ],
  "description-list": [
    "1 件の内容を読むときに使います。何件も比べるときは [[data-table]]、比べる相手がある数値は [[stat]] です。",
    "値を入力するフォームには使いません。名前 1 つをその場で変えるときは [[inline-edit]] です。",
  ],
  stat: [
    "数値を大きく読ませるときに使います。上限に対する量だけを見せるなら [[progress]] の Meter です。",
    "項目どうしを比べるときは [[bar-list]] を使います。",
  ],
  "bar-list": [
    "何件もの項目を量の多い順に比べます。1 つの量の進み具合や上限は [[progress]] です。",
    "列がいくつもある値は [[data-table]] を使います。",
  ],
  steps: [
    "先の決まった手順と、いまいる所を示します。起きたことの記録は [[timeline]] です。",
    "入力や出力とのつながりや、分かれた担当を見せるときは [[flow-diagram]] を使います。",
  ],
  timeline: [
    "いつ何が起きたかを残します。配送や設備のように、人がいない記録にも使えます。これからの手順は [[steps]] です。",
    "本文のあるやり取りと混ぜるときは、[[message]] の event を使います。",
  ],
  tabs: ["中身を持たず、見せ方だけを替えるときは [[toggle-group]] を使います。"],
  disclosure: ["同じ高さの中身を切り替えるときは、[[tabs]] を使います。"],
  "scroll-area": ["件数が多く、位置を覚えたい一覧は [[pager]] を使います。"],
  "reorder-list": ["フォルダなど、別の場所へ移すときは [[drag-move]] を使います。"],
  divider: ["見出しのあるまとまりは、[[layout]] の Panel で分けます。"],
  notice: [
    "読んで対応するまで残る通知に使います。操作の結果を短く返すときは [[toast]] です。",
    "決めないと先へ進めないときは [[dialog]] か [[confirm-dialog]] を使います。",
  ],
  empty: ["読み込み中は [[skeleton]]、失敗は [[notice]] で伝えます。"],
  progress: [
    "Progress は処理の進み具合、Meter は上限のある量です。",
    "処理がいくつも並ぶときは [[task-list]] を使います。",
  ],
  "task-list": [
    "1 つの処理の進み具合だけなら [[progress]] を使います。",
    "TaskList は処理の一覧、TaskTrace は 1 つの返事や結果に添える経過です。",
    "処理どうしのつながりを見せるときは [[flow-diagram]]、人の操作の履歴は [[timeline]] を使います。",
  ],
  skeleton: ["出てくる形が分からない短い待ちは、[[spinner]] を使います。"],
  spinner: ["画面の中身を読み込むときは [[skeleton]]、長い処理は [[progress]] を使います。"],

  dialog: [
    "入力や答えが要るときに使います。元に戻せない操作の確認は [[confirm-dialog]] です。",
    "元の画面を見ながら読み書きするときは [[sheet]]、短い補足は [[popover]] を使います。",
  ],
  "confirm-dialog": ["元に戻せる操作は確かめずに実行し、[[toast]] に「元に戻す」を付けます。"],
  sheet: [
    "画面の中央で答えを求めるときは [[dialog]] を使います。",
    "元の画面を読みながら書くときは seeThrough にします。後ろは操作できないので、狭い画面でも後ろが見える bottom が向いています。",
  ],
  popover: [
    "クリックして開く補足や小さな操作に使います。名前を添えるだけなら [[tooltip]] です。",
    "操作の一覧は [[menu]] を使います。",
  ],
  tooltip: ["読まないと困る説明や、操作を含むものは [[popover]] を使います。タッチでは出ません。"],
  toast: [
    "成功やお知らせは数秒で消え、失敗は閉じるまで残ります。同じ通知が続くと、積まずに回数を数えます。",
    "画面の中で、状態が続くあいだ出しておく通知は [[notice]] を使います。",
  ],

  "media-card": [
    "画像を大きく見るだけなら [[image-view]]、候補をいまの画像と見比べて選ぶなら [[image-picker]] を使います。",
  ],
  "image-view": ["名前や操作を添えて並べるときは、[[media-card]] を使います。"],
  "image-picker": ["登録済みの画像から選ぶだけなら、[[media-card]] の MediaPicker を使います。"],

  "approval-card": ["自分が始めた操作をその場で確かめるときは [[confirm-dialog]] を使います。"],

  "suggestion-list": ["選んで値を決める項目は [[radio-group]] や [[select]] を使います。"],

  "closable-tabs": ["同じ対象の見せ方を切り替えるだけなら [[tabs]] を使います。"],
  highlight: ["一覧の行の中で強調するときは、[[list-item]] の highlight に語を渡します。"],
  "code-block": ["変わる前と後を見せるときは [[text-diff]]、文に印を付けるときは [[annotated-text]] を使います。"],
  "text-diff": [
    "いくつもの違いを並べるときは、[[disclosure]] の中に title なしで置き、note に countTextDiff の行数を書きます。",
    "内容をそのまま写すだけなら [[code-block]] を使います。",
  ],
  "annotated-text": ["検索した語を強調するだけなら [[highlight]] を使います。"],
  "flow-diagram": ["1 本の順番だけなら [[steps]]、いまの進み具合の一覧は [[task-list]] を使います。"],
  markdown: ["コードや設定だけを見せるときは [[code-block]]、その場で直す文は [[editable-text]] を使います。"],
  "activity-feed": [
    "1 つの結果に至るまでの作業を、読み返せるように残すときに使います。待っている間の進み具合だけなら [[task-list]] です。",
    "人の操作の履歴は [[timeline]]、やり取りに 1 行だけ挟む記録は [[message]] の event を使います。",
  ],
  message: ["値の変化だけを日付ごとに並べるときは [[timeline]] を使います。"],
  "message-list": [
    "中に [[message]] を並べ、下に [[composer]] を置きます。",
    "形のそろった大量の行は [[log-list]] を使います。",
  ],
  composer: ["送らずに保存する長い文は [[textarea]] を使います。"],
};
