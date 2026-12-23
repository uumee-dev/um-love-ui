import { describe, expect, it } from "vitest";
import { arrivalTimes, clock, isOpen, NOW, type Place, PLACES, span, stayOf } from "../site/sample/night/data";

const of = (id: string) => PLACES.find((place) => place.id === id) as Place;

describe("夜の店のサンプル", () => {
  it("日付をまたいだ時刻も、時計の読み方で出す", () => {
    expect([clock(NOW), clock(24 * 60), clock(26 * 60 + 5)]).toEqual(["22:30", "0:00", "2:05"]);
    expect([span(206), span(60), span(0)]).toEqual(["3 時間 26 分", "1 時間", "0 分"]);
  });
  it("いられる時間は、歩く時間を引いて数える。最後に入れる時刻を過ぎたら 0", () => {
    expect(stayOf(of("blue"), NOW)).toBe(206);
    expect(stayOf(of("blue"), 25 * 60)).toBe(60);
    expect(stayOf(of("blue"), 25 * 60 + 45)).toBe(0);
    expect(isOpen(of("bread"), NOW)).toBe(false);
  });
  it("取れる時刻は、歩いて間に合い、店が受け付ける間だけ", () => {
    for (const place of PLACES.filter(({ seats }) => seats !== null))
      for (const time of arrivalTimes(place)) {
        expect(time).toBeGreaterThanOrEqual(NOW + place.walk);
        expect(stayOf(place, time)).toBeGreaterThanOrEqual(30);
      }
    expect(arrivalTimes(of("roof")).map(clock)).toEqual(["23:00", "23:30"]);
  });
});
