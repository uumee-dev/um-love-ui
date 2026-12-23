import { CodeBlock, RadioGroup, Text } from "@uumee/um-love-ui";
import { DraftingCompass } from "lucide-react";
import { type ComponentType, useState } from "react";
import { useLinkProps } from "../route";
import { Repeated } from "../sample/compare/Repeated";
import { ReplyNext } from "../sample/compare/ReplyNext";
import { Workload } from "../sample/compare/Workload";
import { Doc, DocSection } from "./Doc";
import styles from "./DesignPage.module.css";

type Who = "reply" | "load" | "repeat";

const CASES: {
  value: Who;
  label: string;
  description: string;
  Screen: ComponentType;
  first: string;
  leftOut: string;
}[] = [
  {
    value: "reply",
    label: "順に返事をする人",
    description: "机で続けて返します",
    Screen: ReplyNext,
    first: "いちばん急ぐ 1 件。選ぶ手間をなくし、送ると次が出ます。",
    leftOut: "一覧と絞り込み。順に片付ける人には、選ぶ操作が 1 件ごとに増えるだけです。",
  },
  {
    value: "load",
    label: "遅れと偏りを直す人",
    description: "朝に 1 回見ます",
    Screen: Workload,
    first: "担当ごとの量。長さで比べ、多い人を選ぶと、遅れているものが横に出ます。",
    leftOut: "返事を書く欄と本文。この人が決めるのは、だれに任せるかだけです。",
  },
  {
    value: "repeat",
    label: "同じ質問を減らす人",
    description: "月に 1 回まとめます",
    Screen: Repeated,
    first: "質問の文と、その数。載せるものを選ぶと、減る件数が上の文で分かります。",
    leftOut: "期限、担当、状態。どれも、案内に何を載せるかの判断に使いません。",
  },
];

/** 同じデータから、使う人ごとに違う画面を出す */
function Cases() {
  const [who, setWho] = useState<Who>("reply");
  const { Screen, first, leftOut, label } = CASES.find((item) => item.value === who) ?? CASES[0];
  return (
    <div className={styles.cases}>
      <RadioGroup cards aria-label="使う人" options={CASES} value={who} onValueChange={setWho} />
      <div className={styles.screen} role="group" aria-label={`${label}の画面`}>
        <Screen key={who} />
      </div>
      <dl className={styles.why}>
        <div>
          <dt>主役</dt>
          <dd>{first}</dd>
        </div>
        <div>
          <dt>置かないもの</dt>
          <dd>{leftOut}</dd>
        </div>
      </dl>
    </div>
  );
}

const REASONS = [
  {
    weak: "見やすいので、表にした",
    works: "電話の相手が言うのは用件と会社名なので、2 つを 1 か所で読めるようにする",
    looks: "件名だけを太くし、番号は薄くする。目は件名を縦に下り、止まった行だけ右へ進む",
  },
  {
    weak: "サンプルが横に開くので、横に開く",
    works: "候補を続けて見比べるので、開いたまま次を選べるようにする",
    looks: "並びの形を変えずに右を空ける。見ていた行の位置が動かず、どこまで見たかを失わない",
  },
];

const COMMANDS = `npx um-love-ui design                   # 画面の決め方を読む
npx um-love-ui design parts             # コンポーネントの使い分けを読む
npx um-love-ui design new src/Loan.tsx  # 設計の記録を作り、根拠を書いてから画面を書く
npx um-love-ui design check src         # 記録の抜け、根拠のない決めごと、サンプルの写しを見つける`;
const RULE = "画面を作る・直すときは、先に `npx um-love-ui design` を読み、設計の記録を書いてから始める。";

export function DesignPage() {
  const linkTo = useLinkProps();
  return (
    <Doc
      icon={<DraftingCompass />}
      tone="sky"
      title="画面の決め方"
      lead="組み立ては、サンプルからではなく、使う人とすることから決めます。"
    >
      <DocSection title="同じデータでも、画面は変わる">
        <Text>
          どれも、同じ問い合わせ 150 件から作っています。
          <a {...linkTo("sample", "support")}>サンプルの一覧の画面</a>
          は、過去のやり取りを探す人のためのもので、この 3 人には合いません。
        </Text>
        <Cases />
      </DocSection>
      <DocSection title="決める順番">
        <ol className={styles.order}>
          <li>
            <b>使う人</b>
            だれが、どんな状態で、1 日に何回使うか。決めた後、次に何をするか。
          </li>
          <li>
            <b>件数</b>0 件、ふつう、最大。最大で崩れる形は、最初から選びません。
          </li>
          <li>
            <b>主役</b>
            最初に見るものを 1 つ。一覧とは限りません。1 件、量、時間、場所も主役になります。
          </li>
          <li>
            <b>案を 2 つ以上</b>
            主役か、1 度に見せる数か、並びの軸が違う案を出し、いちばん多い操作をたどって比べます。
          </li>
          <li>
            <b>見て直す</b>
            広い幅とスマホの幅で撮り、画像を見ます。見るまでは、できたと言いません。
          </li>
        </ol>
      </DocSection>
      <DocSection title="根拠は、2 つそろえる">
        <Text>
          機能の根拠は、だれのどの操作が楽になるか。デザインの根拠は、目がどこから入り、次にどこへ行くかです。
        </Text>
        <div className={styles.reasons}>
          {REASONS.map((reason) => (
            <div key={reason.weak}>
              <p>
                <b>これだけでは足りない</b>「{reason.weak}」
              </p>
              <dl className={styles.why}>
                <div>
                  <dt>機能の根拠</dt>
                  <dd>{reason.works}。</dd>
                </div>
                <div>
                  <dt>デザインの根拠</dt>
                  <dd>{reason.looks}。</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      </DocSection>
      <DocSection title="美しさを確かめる">
        <ul>
          <li>目を細めても、主役が分かる。同じ強さの面を並べない。</li>
          <li>役目の違うものは、形も違う。名前と件数を、同じ書き方で並べない。</li>
          <li>関係のあるものは近く、ないものは離す。始まりの位置はそろえる。</li>
          <li>光と色は、選んだもの、進んでいるもの、急ぐものだけ。</li>
          <li>題材の名前を入れ替えても成り立つなら、まだ題材から作っていない。</li>
        </ul>
      </DocSection>
      <DocSection title="AI に画面を書かせるとき">
        <Text>
          決め方と検査は、パッケージに入っています。検査は、根拠が書いてあるかと、サンプルの写しでないかを確かめます。良いデザインかどうかは、画面を見て人が決めます。
        </Text>
        <CodeBlock title="アプリの CLAUDE.md や AGENTS.md に加える 1 行">{RULE}</CodeBlock>
        <CodeBlock title="ターミナル">{COMMANDS}</CodeBlock>
      </DocSection>
    </Doc>
  );
}
