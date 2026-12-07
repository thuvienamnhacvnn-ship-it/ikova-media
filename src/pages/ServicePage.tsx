import { useCallback, useEffect } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import PageFrame from "../components/PageFrame";
import BigFooter from "../components/BigFooter";
import { PAGES } from "../content/services";
import { slug } from "../content/pools";
import type { PortalId } from "../lib/geometry";
import Canvas from "./platform/Campaign";
import Desktop from "./platform/Desktop";
import Ops from "./platform/Ops";
import Showroom from "./platform/Showroom";
import ProductView from "./ProductView";
import Wall from "./Wall";
import BaoGia from "./BaoGia";
import "./service.css";
import "./product.css";
import "./platform/platform.css";
import { motionStore } from "../lib/motionStore";

/** Bốn cổng = bốn nền tảng khác nhau. */
const PLATFORM = {
  marketing: { View: Canvas, cls: "is-platform is-canvas" },
  webapp: { View: Desktop, cls: "is-platform" },
  print: { View: Showroom, cls: "is-platform" },
  design: { View: Ops, cls: "is-platform" },
} as const;

/** Mỗi cổng là một nền tảng chiếm trọn màn; bấm một dịch vụ (?sp=…) thì sang trang sản phẩm chuyên sâu có đặt hàng; ?xem=thu-vien mở tường mẫu. */
export default function ServicePage({ id }: { id: PortalId }) {
  const d = PAGES[id];
  const { hash, key } = useLocation();
  const [sp, setSp] = useSearchParams();
  const cur = sp.get("sp");
  const lib = sp.get("xem") === "thu-vien";
  const quote = sp.get("xem") === "bao-gia";
  const service = d.services.find((s) => slug(s.title) === cur);
  const open = useCallback((title: string) => setSp({ sp: slug(title) }), [setSp]);
  const back = useCallback(() => setSp({}), [setSp]);
  const library = useCallback(() => setSp({ xem: "thu-vien" }), [setSp]);

  useEffect(() => {
    const el = document.querySelector<HTMLElement>(".page-scroll");
    el?.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    const render = requestAnimationFrame(() => {
      if (!document.querySelector(".agent-modal, .vw")) document.querySelector<HTMLElement>("[data-page-title]")?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(render);
  }, [cur, lib, quote]);
  useEffect(() => {
    if (!hash) return;
    const render = requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({
      block: "start", behavior: motionStore.isPaused() ? "instant" : "smooth",
    }));
    return () => cancelAnimationFrame(render);
  }, [hash, key]);

  const { View, cls } = PLATFORM[id];
  return (
    <PageFrame id={id} seed={id.length} mode={quote ? "is-platform" : service || lib ? "" : cls}>
      {quote
        ? <div style={{ height: "100%" }}><BaoGia onBack={back} /></div>
        : service
        ? <ProductView key={service.title} id={id} service={service} onBack={back} onOpen={open} />
        : lib
          ? (<><button className="ax-ghost lib-back" onClick={back} data-page-title>← Quay lại nền tảng</button><Wall key={id} id={id} onOpenProduct={open} /><BigFooter cta="Đặt hàng" onCta={() => open(d.services[0].title)} /></>)
          : <View key={id} d={d} open={open} library={library} />}
    </PageFrame>
  );
}
