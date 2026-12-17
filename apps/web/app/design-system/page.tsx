"use client";

import { useTranslations } from "next-intl";
import { Badge, Button, Container, Input, Rating, SectionHeading, Skeleton, Textarea } from "@blush/ui";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function DesignSystemPage() {
  const t = useTranslations("design");
  return (
    <>
      <Navbar />
      <main>
        <Container>
          <div className="design-header"><p className="eyebrow">Blush Luxe</p><h1>{t("title")}</h1></div>
          <section className="design-section"><h2>{t("colors")}</h2><div className="color-grid">
            {["#FAF7F2","#F3E1DC","#2B1D16","#C8A96A","#A9B8A0"].map((color)=><div className="color-token" key={color}><span style={{background:color}}/><code>{color}</code></div>)}
          </div></section>
          <section className="design-section"><h2>{t("components")}</h2>
            <div className="component-grid">
              <div><h3>{t("button")}</h3><div className="button-row"><Button>{t("primary")}</Button><Button variant="secondary">{t("secondary")}</Button><Button variant="ghost">{t("ghost")}</Button><Button variant="icon">♡</Button></div></div>
              <div><h3>{t("input")}</h3><Input aria-label={t("input")} placeholder="Type here" /></div>
              <div><h3>{t("textarea")}</h3><Textarea aria-label={t("textarea")} /></div>
              <div><h3>{t("select")}</h3><select className="ui-input" aria-label={t("select")}><option>Blush</option><option>Espresso</option></select></div>
              <div><h3>{t("checkbox")}</h3><label><input type="checkbox"/> Checked</label></div>
              <div><h3>{t("radio")}</h3><label><input type="radio" name="design"/> Option</label></div>
              <div><h3>{t("switch")}</h3><input type="checkbox" role="switch" aria-label={t("switch")}/></div>
              <div><h3>{t("badge")}</h3><Badge tone="gold">{t("new")}</Badge></div>
              <div><h3>{t("rating")}</h3><Rating value={4}/></div>
              <div><h3>{t("skeleton")}</h3><Skeleton/><div style={{height:8}}/><Skeleton/></div>
              <div><h3>{t("modal")}</h3><div className="demo-modal" role="dialog">Modal</div></div>
              <div><h3>{t("drawer")}</h3><div className="demo-drawer">Drawer</div></div>
              <div><h3>{t("accordion")}</h3><details><summary>Details</summary><p>Accordion content</p></details></div>
              <div><h3>{t("tabs")}</h3><div className="demo-tabs"><span>One</span><span>Two</span></div></div>
              <div><h3>{t("swatch")}</h3><div className="swatches"><i style={{background:"#F3E1DC"}}/><i style={{background:"#2B1D16"}}/><i style={{background:"#C8A96A"}}/></div></div>
              <div><h3>{t("stepper")}</h3><div className="demo-stepper"><button type="button">−</button><span>1</span><button type="button">+</button></div></div>
              <div><h3>{t("price")}</h3><strong>TSh 125,000</strong> <del>TSh 150,000</del></div>
              <div><h3>{t("section")}</h3><SectionHeading eyebrow="Collection" title="The Blush Edit" description="Considered pieces for every moment."/></div>
              <div><h3>{t("toast")}</h3><div className="demo-toast">Added to bag</div></div>
              <div><h3>{t("container")}</h3><div className="demo-container">Content width</div></div>
            </div>
          </section>
        </Container>
      </main>
      <Footer />
    </>
  );
}
