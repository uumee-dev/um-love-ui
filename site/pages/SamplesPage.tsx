import { Text } from "@uumee/um-love-ui";
import { ArrowRight, MonitorPlay } from "lucide-react";
import { useLinkProps } from "../route";
import { Doc } from "./Doc";
import { SAMPLES, SampleShot } from "./SampleShot";
import styles from "./SamplesPage.module.css";

export function SamplesPage() {
  const linkTo = useLinkProps();
  return (
    <Doc
      icon={<MonitorPlay />}
      tone="emerald"
      title="サンプル"
      lead="画面いっぱいで開きます。どれも、その題材と使う人のための答えです。"
    >
      <Text>
        組み立てを写す前に、使う人とすることが同じかを確かめてください。違うときの決め方は、
        <a {...linkTo("design")}>画面の決め方</a>にあります。
      </Text>
      <div className={styles.list}>
        {SAMPLES.map((sample) => (
          <a key={sample.id} {...linkTo("sample", sample.id)} className={styles.item}>
            <SampleShot id={sample.id} />
            <span className={styles.text}>
              <b>
                {sample.title}
                <ArrowRight />
              </b>
              <span>{sample.note}</span>
              <span className={styles.when}>
                <b>合う条件</b>
                {sample.fits}
              </span>
              <span className={styles.when}>
                <b>違うとき</b>
                {sample.otherwise}
              </span>
            </span>
          </a>
        ))}
      </div>
    </Doc>
  );
}
