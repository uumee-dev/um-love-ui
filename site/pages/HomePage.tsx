import { Button } from "@uumee/um-love-ui";
import { useLinkProps } from "../route";
import { HomeBoard } from "./HomeBoard";
import styles from "./HomePage.module.css";

/** スマホの下の並びには出ない画面への入口 */
const GUIDES = [
  { page: "principles", label: "デザイン原則" },
  { page: "design", label: "画面の決め方" },
  { page: "theme", label: "テーマと背景" },
] as const;

/** 主役は言葉。何のライブラリで、何がほかと違うのかを大きく書く。部品は、雰囲気が伝わる程度に後ろへ下げる */
export function HomePage() {
  const linkTo = useLinkProps();
  return (
    <>
      <header className={styles.lead}>
        <h1>
          <span>
            <em>夜の街の灯り</em>のような、
          </span>
          <span>React の UI ライブラリ</span>
        </h1>
        <p>
          <span>いまいる所、選んだもの、進んでいるもの。</span>
          <span>見てほしい所だけに、灯りがともります。</span>
        </p>
        <div className={styles.actions}>
          <Button size="lg" variant="solid" render={<a {...linkTo("start")}>インストール</a>} />
          <Button size="lg" render={<a {...linkTo("components")}>コンポーネントを見る</a>} />
        </div>
      </header>
      <HomeBoard />
      <nav className={styles.guides} aria-label="使い始める前に">
        {GUIDES.map(({ page, label }) => (
          <Button key={page} variant="ghost" render={<a {...linkTo(page)}>{label}</a>} />
        ))}
      </nav>
    </>
  );
}
