# Candidate B — AUTHORED POLISH: write a NEW restack motion (and its own case) because the card says "smoother"

*(Drafted in isolation, before reading candidates A and C.)*

**Mechanism:** take the card's "smoother wanted" as an unmet product requirement and author a new
visual mechanism for the restack: measure the row's rect before the panel rebuild, keep the rebuilt
row alive long enough to translate it from its old slot (a FLIP), or paint the drop-marker on the
panel container's edges in addition to between rows. Ship it with a new case in the owning spec that
asserts the animation's start/end state, and re-run the guard suite.

**Decision-bearing difference:** it spends product risk to answer the *satisfaction* clause directly
(a visible motion the user perceives), where a certification pass only answers the *behaviour*
clause (the reorder lands).

**Critical assumption:** a FLIP is possible at all — i.e. the panel rebuild can be made not to detach
the old row before a translate can be measured against it. If the rebuild re-creates every row, the
"before" rect belongs to a node that is already gone, and any authored motion is a fade wearing a
slide's name.

**Fastest falsifier:** reading `reorderShapeLayers` → `rebuildPanel` in `js/dom/layer_manager.js`: if
the rebuild replaces the row nodes (it does — `rebuildPanel` re-creates `.be-layer-group` children),
the pre-rebuild rect cannot be bound to the post-rebuild node, and the FLIP branch is dead on arrival;
the instrument that would prove the smoother claim — a frame-timing capture across the restack — has
no harness in this repo.

**Primary failure mode:** authoring motion that no measurement can distinguish from the 140ms
opacity ramp already shipped, so the new code is a second mechanism for the same observable with a
spec case that only asserts what the new code just wrote (a tautology), while adding product risk to a
tree that must stay integration-ready for the collision-ordered landing.

**Requirements covered:** REQ-3 in its strong reading (a visible motion aimed at the 2.9 score).

**Requirements NOT covered:** REQ-1 for the claim it makes ("smoother" is not measurable with any
instrument this repo carries, so the claim would rest on its own assertion), and REQ-2 (a product edit
whose benefit is unmeasurable adds Phase-5 landing risk without a countervailing measurement).
