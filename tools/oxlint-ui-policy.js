/**
 * oxlint の JS プラグイン。UI の決まり（CLAUDE.md「UI の決まり」）のうち、組み込みの規則で書けないものを守る。
 * どこに効かせるかは、.oxlintrc.json の overrides で決める。
 */

const MESSAGE =
  "components/ui の外では className に Tailwind のクラスを書かない。ui のコンポーネントか、CSS Modules（styles.xxx）を使う";

/**
 * className に渡してよい式か。CSS Modules の参照（styles.x）と、その出し分け・つなぎ合わせだけを許す。
 * 関数の呼び出しは、引数がすべて許せる式のときだけ許す（cn("flex") は文字列があるので違反）
 */
function isAllowed(node) {
  switch (node.type) {
    case "MemberExpression":
    case "Identifier":
      return true;
    case "ConditionalExpression":
      return isAllowed(node.consequent) && isAllowed(node.alternate);
    case "LogicalExpression":
      return isAllowed(node.right);
    case "CallExpression":
      return node.arguments.every(isAllowed);
    case "TemplateLiteral":
      // `${styles.a} ${styles.b}` のように、つなぐだけの空白しか書いていないもの
      return node.quasis.every((q) => q.value.raw.trim() === "") && node.expressions.every(isAllowed);
    default:
      return false;
  }
}

const noUtilityClassName = {
  meta: { type: "problem", docs: { description: MESSAGE } },
  create(context) {
    return {
      JSXAttribute(node) {
        if (node.name.name !== "className" || !node.value) return;
        const value = node.value.type === "JSXExpressionContainer" ? node.value.expression : node.value;
        if (!isAllowed(value)) context.report({ node, message: MESSAGE });
      },
    };
  },
};

const MOTION_MESSAGE =
  "動きはトークンで書く（CLAUDE.md「モーションの決まり」）。duration-(--duration-*)・ease-(--ease-*)・transition-[動かすプロパティ] を使う";

/** 1 つのクラス（data-open: などの前置きを外したもの）が、トークンを使わない動きの指定か */
const RAW_MOTION =
  /^(transition-all|ease-(in|out|in-out|linear|\[.*\])|(animation-)?duration-(\d+|\[.*\])|delay-(\d+|\[.*\]))$/;

function rawMotionClasses(text) {
  return (
    text
      .split(/\s+/)
      .map((token) => token.split(":").pop())
      .filter((token) => RAW_MOTION.test(token))
      // 任意値でも、トークンを使った計算（calc(var(--duration-base) * 2) など）は許す
      .filter((token) => !/var\(--(duration|ease)-/.test(token))
  );
}

/** components/ui の中のクラスの文字列に、トークンを使わない動きの指定（transition-all・duration-200 など）を書かない */
const motionTokens = {
  meta: { type: "problem", docs: { description: MOTION_MESSAGE } },
  create(context) {
    const check = (node, text) => {
      const found = rawMotionClasses(text);
      if (found.length > 0) context.report({ node, message: `${MOTION_MESSAGE}（${found.join("・")}）` });
    };
    return {
      Literal(node) {
        if (typeof node.value === "string") check(node, node.value);
      },
      TemplateElement(node) {
        check(node, node.value.raw);
      },
    };
  },
};

const TEXT_MESSAGE =
  "コンポーネントが出す文は src/locale の辞書（ja.ts と en.ts）に置き、useMessages() で読む（CLAUDE.md「文言の決まり」）";

/** かな・カナ・漢字と、日本語の記号（「」、。〜（）など）、日本語に決め打ちした書式 */
const JAPANESE = /[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]|ja-JP/;

/** new Error(…) の中か。使い方の誤りを開発者に伝える文で、画面には出ない */
function isInError(node) {
  for (let at = node.parent; at; at = at.parent)
    if (at.type === "NewExpression") return at.callee.type === "Identifier" && at.callee.name === "Error";
  return false;
}

/** src に日本語の文を直に書かない。英語で使うアプリに、日本語が混ざって出るため。コメントと正規表現（入力の解析）は対象外 */
const noJapaneseText = {
  meta: { type: "problem", docs: { description: TEXT_MESSAGE } },
  create(context) {
    const check = (node, text) => {
      if (JAPANESE.test(text) && !isInError(node)) context.report({ node, message: TEXT_MESSAGE });
    };
    return {
      Literal(node) {
        if (typeof node.value === "string") check(node, node.value);
      },
      TemplateElement(node) {
        check(node, node.value.raw);
      },
      JSXText(node) {
        check(node, node.value);
      },
    };
  },
};

export default {
  meta: { name: "ui-policy" },
  rules: {
    "no-utility-classname": noUtilityClassName,
    "motion-tokens": motionTokens,
    "no-japanese-text": noJapaneseText,
  },
};
