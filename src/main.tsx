import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { AppProvider } from "./store";
import { invoke } from "@tauri-apps/api/core";
import "./index.css";
import { initPlaybackLog, installPlaybackPageEvents } from "./playbackDiagnostics";

installPlaybackPageEvents();
void initPlaybackLog();

/* 启动时恢复用户保存的代理（设置页里粘贴的链接） */
try {
  const savedProxy = localStorage.getItem("hghub_proxy");
  if (savedProxy) invoke("proxy_set", { raw: savedProxy }).catch(() => {});
} catch {}

/* 启动时恢复「强制走代理」开关：安卓默认开（不直连），用户可以手动关 */
try {
  const savedForce = localStorage.getItem("hghub_force_proxy");
  const force = savedForce === null ? /Android/i.test(navigator.userAgent) : savedForce === "1";
  invoke("force_proxy_set", { enabled: force }).catch(() => {});
} catch {}

/* 运行期错误统一落到 debug.log，便于自查 */
function report(kind: string, msg: string) {
  invoke("debug_log", { msg: `[${kind}] ${msg}` }).catch(() => {});
}
window.addEventListener("error", (e) => {
  report("error", `${e.message} @ ${e.filename}:${e.lineno}:${e.colno}`);
});
window.addEventListener("unhandledrejection", (e) => {
  report("reject", String((e.reason && (e.reason.stack || e.reason.message)) || e.reason));
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  </React.StrictMode>,
);
