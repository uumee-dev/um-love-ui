import {
  Bell,
  ChartNoAxesColumn,
  Compass,
  Image,
  Layers,
  ListFilter,
  MessagesSquare,
  MousePointerClick,
  PanelsTopLeft,
  TextCursorInput,
  type LucideIcon,
} from "lucide-react";
import type { FileKey } from "./source";
import type { CatalogEntry } from "./types";

type Row = [id: string, name: string, summary: string, points?: string[]];

const group = (file: FileKey, rows: Row[]): CatalogEntry[] =>
  rows.map(([id, name, summary, points]) => ({ id, name, summary, points, file }));

export interface Category {
  id: string;
  label: string;
  icon: LucideIcon;
  entries: CatalogEntry[];
}

/** コンポーネントの一覧。分野の名前は、画面でしたいことで付ける */
export const CATEGORIES: Category[] = [
  {
    id: "frame",
    label: "画面の枠",
    icon: PanelsTopLeft,
    entries: [
      ...group("frame", [
        [
          "app-frame",
          "AppFrame・AsidePanel・NavGroup・NavItem・NavSection・NavSubItem",
          "左の移動と右のパネルを、開け閉めできるアプリの枠です。",
        ],
        [
          "layout",
          "Stack・CardGrid・PageHeader・Panel・PanelRow・Text",
          "見出し・まとまり・並びを、CSS を書かずに作ります。",
        ],
        ["list-detail", "ListDetail", "一覧から選んだ 1 件を、手前に重なる面に出します。"],
        ["detail-pane", "DetailPane", "選んだ 1 件を、見出し・中身・操作の 3 段で見せます。"],
        ["side-panel", "SidePanel", "ページの左に、絞り込みや目次を置きます。"],
        ["splitter", "Splitter", "欄を境界線で分け、大きさを変えられます。"],
        [
          "scene-background",
          "SceneBackground",
          "画面の奥で、単純な図形がゆっくり動く背景です。",
          [
            "1 画面に 1 つだけ敷きます。",
            "見えていない間と「動きを減らす」設定では止まり、描画の遅い端末では解像度を下げます。",
          ],
        ],
        ["leave-guard", "LeaveGuardProvider", "保存していない変更があるまま離れるときに確かめます。"],
        [
          "locale-provider",
          "LocaleProvider",
          "コンポーネントが自分で出す文を、日本語か英語にします。",
          [
            "アプリの入口で、ToastProvider や ConfirmProvider の外側を包みます。",
            "いまの言語は useLocale で読めます。カラーテーマの名前は themesIn(locale) で受け取ります。",
            '単位は、英語では { one: "file", other: "files" } の形で渡すと、件数に合わせて変わります。',
            "読み上げの言語は <html lang> で決まるので、アプリで切り替えます。",
          ],
        ],
      ]),
      ...group("display", [
        ["disclosure", "Disclosure", "見出しから、続きを開きます。"],
        ["scroll-area", "ScrollArea", "決まった高さや幅の中でスクロールします。"],
        ["reorder-list", "ReorderList", "順番を、前後に動かして決めます。"],
        ["divider", "Divider", "まとまりを線で分け、日付や場所を挟みます。"],
      ]),
    ],
  },
  {
    id: "navigation",
    label: "ナビゲーション",
    icon: Compass,
    entries: [
      ...group("browse", [["breadcrumbs", "Breadcrumbs", "いまいる階層と、上に戻る道です。"]]),
      ...group("display", [
        ["tabs", "Tabs", "同じ対象の中身を切り替えます。"],
        ["closable-tabs", "ClosableTabs", "開いたものを行き来し、閉じられるタブです。"],
      ]),
      ...group("browse", [
        [
          "command-menu",
          "CommandMenu",
          "どの画面からも開ける検索です。",
          ["サーバーで検索するときは、query と onQueryChange を渡します。"],
        ],
      ]),
      ...group("display", [["steps", "Steps", "手順と、いまいる所を示します。"]]),
    ],
  },
  {
    id: "action",
    label: "操作",
    icon: MousePointerClick,
    entries: group("action", [
      ["button", "Button", "操作を実行します。", ["大事な操作から順に、solid・outline・ghost を使います。"]],
      ["icon-button", "IconButton", "アイコンだけのボタンに、名前を付けます。"],
      ["copy-button", "CopyButton", "文をコピーし、できたことをその場で返します。"],
      ["toggle", "Toggle", "オンとオフを切り替えます。オンの間は灯ります。"],
      [
        "tile-button",
        "TileButton",
        "中身をまるごとクリックできる枠と、「追加」の枠です。",
        ["名前と説明だけの少ない選択肢は [[radio-group]] を使います。"],
      ],
      [
        "pressable",
        "Pressable",
        "画像やカードを、まるごとクリックできるようにします。",
        ["中に、ほかのボタンは置けません。操作を重ねるときは、外側に並べて上に重ねます。"],
      ],
      ["text-button", "TextButton", "名前や文を、見た目を変えずにクリックできます。"],
      [
        "toolbar",
        "Toolbar",
        "いくつかの操作を、1 列にまとめます。",
        ["一覧の検索と絞り込みは [[list-toolbar]] を使います。"],
      ],
      [
        "menu",
        "Menu・ContextMenu",
        "操作の一覧を、ボタンか右クリックで開きます。",
        ["元に戻せない操作は、線で分けていちばん下に置きます。", "右クリックだけで選べる操作は作りません。"],
      ],
    ]),
  },
  {
    id: "input",
    label: "フォーム",
    icon: TextCursorInput,
    entries: [
      ...group("input", [
        ["input", "Input", "1 行の文字を入力します。"],
        ["textarea", "Textarea", "長い文を入力します。"],
        ["search-input", "SearchInput", "検索の文字を入力します。"],
        ["search-box", "SearchBox", "書くと、当てはまるものを欄の下に種類ごとに出します。"],
        ["suggest-input", "SuggestInput", "自由に書ける欄に、候補を添えます。"],
        ["tag-input", "TagInput", "タグを、候補から選ぶか新しく書いて付けます。"],
        ["number-input", "NumberInput", "数を、増減のボタンでも入力できます。"],
        ["slider", "Slider・RangeSlider", "範囲の中で、量を決めます。"],
        [
          "date-input",
          "DateInput",
          "1 日を、文字かカレンダーで入力します。",
          ['値は "2026-12-23" の文字列です。時差で日がずれません。', "空にできるのは optional のときだけです。"],
        ],
        [
          "date-range-input",
          "DateRangeInput",
          "期間を、1 つのカレンダーで選びます。",
          ["終了日を決める前に、範囲と日数が見えます。"],
        ],
        ["time-input", "TimeInput", "時刻を、書くか一覧から選んで入力します。"],
        ["calendar", "Calendar", "月のカレンダーに、日ごとの印や件数を出します。"],
        [
          "file-input",
          "FileInput",
          "ファイルを、選ぶかドロップして追加します。",
          ["アップロードの処理は持ちません。状態は value で渡します。"],
        ],
        [
          "file-drop-area",
          "FileDropArea",
          "中身の範囲で、ファイルのドロップと貼り付けを受け取ります。",
          ["選んだものを一覧で見せるときは [[file-input]] を使います。"],
        ],
        ["select", "Select", "一覧から 1 つを選びます。"],
        ["combobox", "Combobox", "文字で絞り込んで、1 つを選びます。"],
        ["checkbox", "Checkbox・CheckboxGroup", "いくつでも選べます。"],
        ["radio-group", "RadioGroup", "説明を読み比べて、1 つを選びます。"],
        ["switch", "Switch", "設定をすぐ切り替えます。"],
        [
          "switch-card",
          "SwitchCard",
          "機能のオンとオフ、いまの状況を 1 枚で見せます。",
          [
            "同じ機能には、詳しい画面でも同じ tone を使います。",
            "状況には、設定の説明ではなく、いま起きていることを書きます。",
          ],
        ],
        ["toggle-group", "ToggleGroup・ChipGroup", "短い選択肢から、見せ方や絞り込みを選びます。"],
        ["color-input", "ColorInput", "色を、すぐ選べる色か好きな色から選びます。"],
        ["inline-edit", "InlineEdit", "1 行の値を、その場で変えます。"],
        ["editable-text", "EditableText", "長い文を、読む表示からその場で直します。"],
        ["field", "Field・FieldLayout", "入力を 2 つ並べるときなどに、名前を付けます。"],
        ["form", "Form・FormSection", "値をまとめて送り、足りない入力の下に理由を出します。"],
      ]),
      ...group("frame", [
        ["save-bar", "SaveBar・ActionBar", "画面の下に、保存などの操作をいつも出します。"],
        [
          "change-mark",
          "ChangeMark",
          "保存していない変更のある欄に、印を付けます。",
          ["欄を 1 つずつ包みます。帯は、欄の左の余白に出ます。"],
        ],
      ]),
      ...group("records", [
        [
          "suggestion-list",
          "SuggestionList",
          "入力欄に入れる候補を並べます。",
          ["選んでもすぐには実行せず、入力欄に入れます。"],
        ],
      ]),
    ],
  },
  {
    id: "browse",
    label: "探す・まとめて扱う",
    icon: ListFilter,
    entries: [
      ...group("browse", [
        [
          "list-toolbar",
          "ListToolbar",
          "検索・絞り込み・並び順・見せ方を、1 か所にまとめます。",
          [
            "絞り込みが 3 つ以上ある一覧では、[[side-panel]] に入れて、いつも見えるようにします。",
            "件数と「絞り込みを解除」は、いつも同じ場所に出ます。",
          ],
        ],
        ["saved-views", "SavedViews", "絞り込みと並び順を、名前を付けて残します。"],
        ["data-table", "DataTable", "値を行と列で比べ、並べ替え・選択をします。"],
        ["selection-bar", "SelectionBar", "複数を選んでいる間、件数とまとめて行う操作を出します。"],
        ["list-item", "ListItem", "一覧の 1 行です。検索結果や関連、添付に使います。"],
        ["highlight", "Highlight", "文の中の、検索した語を強調します。"],
        ["pager", "Pager", "一覧をページに分けて送ります。版や写真を 1 件ずつ送る形もあります。"],
      ]),
      ...group("tree", [
        ["tree-view", "TreeView・GroupCard", "入れ子のまとまりを、一覧かカードで見せます。"],
        ["drag-move", "DragMove", "つかんで落として、別の場所に移します。"],
        ["move-dialog", "MoveDialog", "移動先を、木から選びます。"],
        ["group-dialog", "GroupDialog", "まとまりの名前と見た目を決めます。"],
        ["group-delete-dialog", "GroupDeleteDialog", "中身の扱いを選んで削除します。"],
      ]),
    ],
  },
  {
    id: "compare",
    label: "読む・比べる",
    icon: ChartNoAxesColumn,
    entries: [
      ...group("display", [
        [
          "avatar",
          "Avatar・AvatarGroup",
          "人やチームの丸い画像です。",
          ["同じ相手には、どの画面でも同じ tone を渡します。"],
        ],
        ["badge", "Badge", "分類や状態を短く示します。"],
        ["kbd", "Kbd", "ショートカットのキーを、四角で囲んで示します。"],
      ]),
      ...group("frame", [["icon-tile", "IconTile", "機能の色を敷いた、アイコンのタイルです。"]]),
      ...group("display", [
        [
          "description-list",
          "DescriptionList",
          "項目名と値を並べて、1 件の内容を見せます。",
          ["値がない項目も、消さずに「未設定」と出します。"],
        ],
        [
          "stat",
          "Stat・StatGroup",
          "数値を、比べる相手と一緒に見せます。",
          ['減ると良い値は better="down" にします。', "比べる相手（前回・目標・上限）を添えます。"],
        ],
        ["bar-list", "BarList", "項目どうしの量を、棒の長さで比べます。"],
      ]),
      ...group("compare", [
        ["code-block", "CodeBlock", "コードや設定を、行番号を付けて写せます。"],
        [
          "markdown",
          "Markdown",
          "Markdown で書かれた文を、見出し・表・コードの形で出します。",
          ["HTML は解釈しません。リンクは別のタブで開きます。"],
        ],
        ["text-diff", "TextDiff", "変わる前と後の違いを、行と語で見せます。"],
        [
          "annotated-text",
          "AnnotatedText",
          "文の中の範囲に印を付け、分類ごとに見せます。",
          ["印の付いた所は、色だけでなく分類の名前でも分かるようにします。"],
        ],
        ["flow-diagram", "FlowDiagram", "入力から処理、出力までの流れを線でつなぎます。"],
      ]),
    ],
  },
  {
    id: "records",
    label: "やり取りと記録",
    icon: MessagesSquare,
    entries: [
      ...group("records", [
        [
          "message",
          "Message",
          "人や仕組みが残した 1 件を、記録も混ぜて並べます。",
          [
            "やり取りは plain、面で分けるなら card、状態の変更は event です。",
            "bubble は見せ方の 1 つです。自分と相手を左右に分けるときに使います。",
          ],
        ],
        [
          "message-list",
          "MessageList",
          "やり取りと記録を、古い順に読む場所です。",
          [
            '中でスクロールするなら高さの決まった場所に置き、詳細の下に置くなら height="auto" にします。',
            "形のそろった行が大量に増えるものは LogList を使います。",
          ],
        ],
        [
          "composer",
          "Composer",
          "返信・コメント・指示を書いて送ります。",
          [
            "取り消せない送信は、submitKey を既定のままにします。",
            "社内だけのメモは tone を付けて、送り先の違いを見分けます。",
            '画面の下に置いたままにする欄は layout="inline" にします。書く前は 1 行で、読む所を狭めません。',
          ],
        ],
      ]),
      ...group("records", [
        [
          "activity-feed",
          "ActivityFeed・ActivityItem・ActivityLog",
          "自動の処理がした事を 1 本の線でつなぎ、細かい作業を 1 行にたたみます。",
          [
            "読んでほしい段だけを emphasis にします。全部に付けると、見分けられません。",
            "結果の本文は線の外に置きます。",
          ],
        ],
      ]),
      ...group("display", [["timeline", "Timeline", "誰が何をしたかを、日付ごとに並べます。"]]),
      ...group("browse", [
        [
          "log-list",
          "LogList",
          "後ろへ増える長い一覧で、指定の行へ移ります。",
          ["行へ移るには ref の jumpTo を呼びます。"],
        ],
      ]),
    ],
  },
  {
    id: "media",
    label: "画像とメディア",
    icon: Image,
    entries: group("media", [
      ["media-card", "MediaCard・MediaPicker", "画像で見分けるもののカードと、画像を見て選ぶ並びです。"],
      ["image-view", "ImageView・ImageViewer", "画像を決まった枠に出し、クリックで大きく見ます。"],
      ["image-picker", "ImagePicker", "画像の版や候補を見比べて、1 枚を採ります。"],
      ["image-cropper", "ImageCropper・CroppedImage", "画像の切り抜く範囲を決め、その範囲を出します。"],
    ]),
  },
  {
    id: "feedback",
    label: "知らせる・待つ",
    icon: Bell,
    entries: [
      ...group("display", [["notice", "Notice", "画面に残す通知です。"]]),
      ...group("overlay", [["toast", "toast", "操作の結果を、画面の下に知らせます。"]]),
      ...group("display", [
        ["empty", "Empty", "何もないときに、次にすることを示します。"],
        ["load-state", "LoadState", "読み込み中・失敗・空・中身を、1 か所で切り替えます。"],
        ["progress", "Progress・Meter", "処理の進み具合と、上限のある量です。"],
        ["task-list", "TaskList・TaskTrace", "時間のかかる処理の進み具合と、経過を見せます。"],
        ["skeleton", "Skeleton", "読み込み中に、出てくるものの形を見せます。"],
        ["spinner", "Spinner", "短い待ちを示します。"],
      ]),
    ],
  },
  {
    id: "overlay",
    label: "重ねる・確かめる",
    icon: Layers,
    entries: [
      ...group("overlay", [
        ["dialog", "Dialog", "中断して、入力や答えを求めます。"],
        ["confirm-dialog", "ConfirmDialog", "元に戻せない操作の前に確かめます。"],
        ["sheet", "Sheet", "画面の端から、補助の内容を出します。"],
        ["popover", "Popover", "ボタンのそばに、補足を出します。"],
        ["tooltip", "Tooltip", "ポインターを乗せたときに、短い名前を出します。"],
        [
          "approval-card",
          "ApprovalCard",
          "変わることを見せて、承認や差し戻しを決めます。",
          ["変わる内容は、TextDiff などで必ず添えます。", "決めた後も消さず、decision で結果を残します。"],
        ],
      ]),
    ],
  },
];

export const ALL_ENTRIES = CATEGORIES.flatMap((category) => category.entries);
