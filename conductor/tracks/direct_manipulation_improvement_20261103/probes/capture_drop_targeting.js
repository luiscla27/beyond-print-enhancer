/**
 * temp/scratch/capture_drop_targeting3.js — capture the Cluster B frames so every
 * asserted state is ON-SCREEN and readable at 1:1 (the earlier attempts put the
 * indicator below the viewport fold or 5000px off-screen, which is why the vision
 * reviewer could not see it).
 *
 * Strategy:
 *  - pick a target wrapper whose rect is fully inside the viewport;
 *  - pick the invalid pointer position from the CONTAINER rect (just past its
 *    right edge) instead of a hardcoded 5200px, so the red indicator lands on
 *    screen;
 *  - write the measured boxes to measurements.json and emit 1:1 crops of the
 *    indicator + ghost regions for each state.
 *
 * Usage: node temp/scratch/capture_drop_targeting3.js <outdir>
 */
"use strict";

const fs = require("fs");
const path = require("path");
const sharp = require("sharp");
const { launchExtensionContext, bootPage } = require("../../../test/browser_e2e/_helpers.js");

const OUT = path.resolve(process.argv[2] || "temp/scratch/droptargeting_frames3");
const EV = `function evf(t,x,y){return new PointerEvent(t,{bubbles:true,cancelable:true,clientX:x,clientY:y,pointerId:1,pointerType:'mouse',isPrimary:true});}`;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const ctx = await launchExtensionContext();
  const page = await bootPage(ctx);
  const vp = page.viewportSize() || { width: 1280, height: 720 };
  const log = { viewport: vp };
  try {
    log.plan = await page.evaluate(
      ({ vh, EV }) => {
        eval(EV);
        const root =
          document.getElementById("print-layout-wrapper") ||
          document.querySelector(".ct-subsections");
        const c = root.getBoundingClientRect();
        const ws = Array.from(
          document.querySelectorAll(".be-section-wrapper:not(.be-shape-wrapper)"),
        );
        const onScreen = ws.filter((w) => {
          const r = w.getBoundingClientRect();
          return r.top > 30 && r.bottom < vh - 30 && r.height > 80;
        });
        const src = onScreen[0];
        const tgt = onScreen[1] || onScreen[0];
        const s = src.getBoundingClientRect();
        const t = tgt.getBoundingClientRect();
        return {
          container: { left: c.left, top: c.top, right: c.right, bottom: c.bottom },
          srcId: src.id,
          tgtId: tgt.id,
          grabX: s.left + 8,
          grabY: s.top + 8,
          // pointer such that the ghost (top-left at pointer - grab offset) sits
          // mostly over the target section
          dropX: t.left + 10,
          dropY: t.top + 10,
          srcBox: { left: s.left, top: s.top, w: s.width, h: s.height },
          tgtBox: { left: t.left, top: t.top, w: t.width, h: t.height },
        };
      },
      { vh: vp.height, EV },
    );

    const read = `function read(){const i=document.getElementById('be-drop-zone-indicator');const g=document.querySelector('.be-drag-ghost');
      const b=i&&i.getBoundingClientRect();const gb=g&&g.getBoundingClientRect();
      return {cls:i&&i.className,bg:i&&i.style.getPropertyValue('background-color'),border:i&&i.style.getPropertyValue('border'),
        box:b&&{left:b.left,top:b.top,width:b.width,height:b.height},
        ghostBorder:g&&g.style.getPropertyValue('border-color'),
        ghostBox:gb&&{left:gb.left,top:gb.top,width:gb.width,height:gb.height}};}`;

    // --- VALID: ghost over the target section -----------------------------
    log.valid = await page.evaluate(
      ({ p, EV, read }) => {
        eval(EV);
        eval(read);
        const src = document.getElementById(p.srcId);
        src.dispatchEvent(evf("pointerdown", p.grabX, p.grabY));
        src.dispatchEvent(evf("pointermove", p.grabX + 40, p.grabY + 30));
        src.dispatchEvent(evf("pointermove", p.dropX, p.dropY));
        return read();
      },
      { p: log.plan, EV, read },
    );
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, "full-10-valid-gold.png") });

    await page.evaluate(
      ({ p, EV }) => {
        eval(EV);
        document.getElementById(p.srcId).dispatchEvent(evf("pointerup", p.dropX, p.dropY));
      },
      { p: log.plan, EV },
    );
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(OUT, "full-30-snap-landed.png") });

    // --- INVALID: pointer just past the container's RIGHT edge, on screen --
    // The ghost is 224 wide, so a pointer 120px past the right edge still shows
    // the indicator on screen while ghostRect.right exceeds containerRect.right.
    log.invalid = await page.evaluate(
      ({ p, EV, read, vw }) => {
        eval(EV);
        eval(read);
        const src = document.getElementById(p.srcId);
        const badX = Math.min(vw - 120, p.container.right + 60);
        const badY = Math.max(p.container.top + 20, Math.min(400, p.container.bottom - 60));
        src.dispatchEvent(evf("pointerdown", p.grabX, p.grabY));
        src.dispatchEvent(evf("pointermove", p.grabX + 40, p.grabY + 30));
        src.dispatchEvent(evf("pointermove", badX, badY));
        const r = read();
        r.badX = badX;
        r.badY = badY;
        return r;
      },
      { p: log.plan, EV, read, vw: vp.width },
    );
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, "full-20-invalid-red.png") });

    await page.evaluate(
      ({ p, EV }) => {
        eval(EV);
        document.getElementById(p.srcId).dispatchEvent(evf("pointercancel", p.grabX + 40, p.grabY + 30));
      },
      { p: log.plan, EV },
    );
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, "full-40-no-indicator.png") });

    // --- 1:1 crops (NOT resized — a vision reviewer must see real pixels) ---
    async function crop(srcName, box, outName, pad = 16) {
      if (!box || !box.width) return null;
      const left = Math.max(0, Math.round(box.left - pad));
      const top = Math.max(0, Math.round(box.top - pad));
      const width = Math.min(vp.width - left, Math.round(box.width + pad * 2));
      const height = Math.min(vp.height - top, Math.round(box.height + pad * 2));
      if (width < 8 || height < 8) return null;
      await sharp(path.join(OUT, srcName))
        .extract({ left, top, width, height })
        .png()
        .toFile(path.join(OUT, outName));
      return { left, top, width, height };
    }
    log.crops = {
      valid: await crop("full-10-valid-gold.png", log.valid.box, "crop-10-valid-gold.png"),
      validGhost: await crop("full-10-valid-gold.png", log.valid.ghostBox, "crop-10-valid-ghost.png"),
      invalid: await crop("full-20-invalid-red.png", log.invalid.box, "crop-20-invalid-red.png"),
      landed: await crop("full-30-snap-landed.png", log.plan.tgtBox, "crop-30-landed.png"),
    };

    fs.writeFileSync(path.join(OUT, "measurements.json"), JSON.stringify(log, null, 2));
    console.log(JSON.stringify({ plan: log.plan, valid: log.valid, invalid: log.invalid, crops: log.crops }, null, 2));
  } finally {
    await page.close();
    await ctx.close().catch(() => {});
  }
})().catch((e) => {
  console.error("capture failed:", e && (e.stack || e.message));
  process.exit(1);
});
