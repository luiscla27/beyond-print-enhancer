import io

p = "test/unit/panel_real_estate_resize.test.js"
s = io.open(p, encoding="utf-8").read()
s = s.replace("await window.PanelResize.boot();", "await window.bootPanelResize();")
old = "    const declared = window.PanelResize.panels();"
new = """    // The declared range is read from the RENDERED contract (each seam's own aria-valuemin/max),
    // not from a source constant: the module publishes one seam (`window.bootPanelResize`, the
    // name `bootStep("bootPanelResize")` resolves) and nothing else, so the assertion has to go
    // through the DOM the product actually produces.
    const declared = Array.from(window.document.querySelectorAll(".be-panel-seam")).map((seam) => ({
      key: seam.getAttribute("data-panel"),
      min: Number(seam.getAttribute("aria-valuemin")),
      max: Number(seam.getAttribute("aria-valuemax")),
    }));"""
assert old in s, "anchor not found"
s = s.replace(old, new)
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("ok")
