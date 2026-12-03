import { openobserveRum } from "@openobserve/browser-rum";
import { dmg, dmgArm64 } from "../lib/site";

const endpoint = "https://nertec.com.br/api/observability/rum";

if (window.location.origin === "https://phantom.nertec.com.br") {
  openobserveRum.init({
    applicationId: "phantom-site",
    clientToken: "proxy",
    service: "phantom-site",
    env: "production",
    proxy: ({ parameters }) => `${endpoint}?${parameters}`,
    sessionReplaySampleRate: 0,
    telemetrySampleRate: 0,
    trackUserInteractions: false,
    trackResources: false,
    trackLongTasks: false,
    beforeSend(event) {
      if (event.type !== "view" && event.type !== "vital" && event.type !== "action") {
        return false;
      }

      const url = new URL(event.view.url);
      event.view.url = url.origin + url.pathname;
      event.view.referrer = "";
      return true;
    },
  });

  document.addEventListener("click", (event) => {
    const link = event.target instanceof Element ? event.target.closest("a") : null;
    if (link?.origin === window.location.origin &&
        (link.pathname === "/download/" || link.pathname === "/pt-br/download/")) {
      openobserveRum.addAction("download_page_clicked");
    }
    if (link?.href === dmg || link?.href === dmgArm64) {
      openobserveRum.addAction("download_clicked", {
        target: link.href === dmgArm64 ? "arm64" : "universal",
      });
    }
  });
}
