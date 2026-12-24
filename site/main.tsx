import "@uumee/um-love-ui/fonts.css";
import "@uumee/um-love-ui/styles.css";
import "./site.css";
import {
  applyCachedTheme,
  LeaveGuardProvider,
  LocaleProvider,
  ThemeProvider,
  ToastProvider,
  TooltipProvider,
} from "@uumee/um-love-ui";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { LOCALE } from "./locale";

// 前回選んだテーマを、描画の前に適用する
applyCachedTheme();

const root = document.getElementById("root");
if (!root) throw new Error("#root がありません");
createRoot(root).render(
  <StrictMode>
    <LocaleProvider locale={LOCALE}>
      <ThemeProvider>
        <ToastProvider>
          <TooltipProvider>
            <LeaveGuardProvider>
              <App />
            </LeaveGuardProvider>
          </TooltipProvider>
        </ToastProvider>
      </ThemeProvider>
    </LocaleProvider>
  </StrictMode>,
);
