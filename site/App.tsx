import { AppFrame, NavGroup, NavItem, SceneBackground, useMediaQuery, useStoredState } from "@uumee/um-love-ui";
import { BookOpen, Compass, DraftingCompass, House, LayoutGrid, MonitorPlay, Palette } from "lucide-react";
import { type ComponentType, lazy, Suspense, useMemo } from "react";
import { BackgroundContext, backgroundProps, DEFAULT_BACKGROUND } from "./background";
import { CATEGORIES } from "./catalog/entries";
import { ComponentPage } from "./pages/ComponentPage";
import { ComponentsPage } from "./pages/ComponentsPage";
import { DesignPage } from "./pages/DesignPage";
import { HomePage } from "./pages/HomePage";
import { PrinciplesPage } from "./pages/PrinciplesPage";
import { SamplesPage } from "./pages/SamplesPage";
import { StartPage } from "./pages/StartPage";
import { ThemePage } from "./pages/ThemePage";
import { type PageId, RouteContext, useRoute } from "./route";
import { HeaderActions } from "./shell/HeaderActions";
import { Search } from "./shell/Search";
import { Version } from "./shell/Version";
import { useTitleFont } from "./title-font";

const SAMPLES: Record<string, ComponentType<{ onExit: () => void }>> = {
  night: lazy(() => import("./sample/night/NightSample").then((module) => ({ default: module.NightSample }))),
  library: lazy(() => import("./sample/library/LibrarySample").then((module) => ({ default: module.LibrarySample }))),
  document: lazy(() =>
    import("./sample/document/DocumentSample").then((module) => ({ default: module.DocumentSample })),
  ),
  support: lazy(() => import("./sample/support/SupportSample").then((module) => ({ default: module.SupportSample }))),
};

const LINKS = [
  { page: "home", label: "ホーム", icon: <House />, tone: "pink" },
  { page: "start", label: "インストール", icon: <BookOpen />, tone: "sky" },
  { page: "principles", label: "デザイン原則", icon: <Compass />, tone: "amber" },
  { page: "design", label: "画面の決め方", icon: <DraftingCompass />, tone: "sky" },
  { page: "theme", label: "テーマと背景", icon: <Palette />, tone: "orange" },
  { page: "sample", label: "サンプル", icon: <MonitorPlay />, tone: "emerald" },
  { page: "components", label: "コンポーネント", icon: <LayoutGrid />, tone: "violet" },
] as const;

/** スマホの下に並べる画面 */
const PHONE_PAGES: readonly PageId[] = ["home", "start", "sample", "components"];

const PAGES: Partial<Record<PageId, () => React.ReactNode>> = {
  start: StartPage,
  principles: PrinciplesPage,
  design: DesignPage,
  theme: ThemePage,
  sample: SamplesPage,
};

export function App() {
  const route = useRoute();
  const { page, entry, open } = route;
  const [background, setBackground] = useStoredState("um-love-ui:site-background", DEFAULT_BACKGROUND);
  useTitleFont(`${page}/${entry}`);
  const isPhone = useMediaQuery("(max-width: 39.99rem)");
  const scene = backgroundProps(background);
  const backgroundValue = useMemo(() => ({ background, setBackground }), [background, setBackground]);

  const Sample = page === "sample" ? SAMPLES[entry] : undefined;
  if (Sample)
    return (
      <Suspense fallback={null}>
        <Sample onExit={() => open("sample")} />
      </Suspense>
    );

  const category = CATEGORIES.find((item) => item.entries.some(({ id }) => id === entry));
  const found = category?.entries.find(({ id }) => id === entry);
  const Page = PAGES[page];
  const linkItem = (link: (typeof LINKS)[number]) => (
    <NavItem
      key={link.page}
      label={link.label}
      icon={link.icon}
      tone={link.tone}
      current={page === link.page}
      href={`?page=${link.page}`}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        open(link.page);
      }}
    />
  );
  return (
    <RouteContext value={route}>
      <AppFrame
        brand="um-love-ui"
        logo={<img src="/favicon.svg" alt="" />}
        homeHref="?page=home"
        onHome={() => open("home")}
        page={`${page}/${entry}`}
        // 項目は 7 つで、アイコンの下の短い名前で見分けられる。最初は、説明とデモに幅を渡す
        defaultNavState="rail"
        background={scene ? <SceneBackground {...scene} /> : undefined}
        headerStart={<Version />}
        headerCenter={isPhone ? undefined : <Search look="field" />}
        headerActions={<HeaderActions isPhone={isPhone} />}
        nav={<NavGroup>{LINKS.map(linkItem)}</NavGroup>}
        // ほかの画面へは、ホームの「使い始める前に」から移る
        phoneNav={LINKS.filter((link) => PHONE_PAGES.includes(link.page)).map(linkItem)}
      >
        {page === "home" && <HomePage />}
        <BackgroundContext value={backgroundValue}>{Page && <Page />}</BackgroundContext>
        {page === "components" &&
          (category && found ? <ComponentPage entry={found} category={category} /> : <ComponentsPage />)}
      </AppFrame>
    </RouteContext>
  );
}
