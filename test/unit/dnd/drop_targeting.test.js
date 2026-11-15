const assert = require('assert');
const { JSDOM } = require('jsdom');
const path = require('path');
const fs = require('fs');

/**
 * Phase 1 (direct_manipulation_improvement_20261103, Cluster B) unit tests:
 * Drop Targeting — drop zone highlighting (valid gold / invalid red), the
 * drop zone indicator element lifecycle, and the snap-to-slot transition.
 * Constants are tested against the exported module; behavior is tested in a
 * jsdom boot of dnd.js.
 *
 * Geometry notes (they pin what the tests assert):
 *  - `updateDropTargetFeedback` measures the GHOST rect from the pointer
 *    position (clientX/clientY as its top-left), so "over the target" means
 *    the ghost rect overlaps the target wrapper's rect.
 *  - `finalizeDrop` only writes the transition when the drop actually moves
 *    the wrapper (dx/dy vs its current left/top).
 *  - Snapping is to the 16px grid in container space; container rect is
 *    (0,0)-(1000,800) with scale 1 in this harness.
 */
describe('DnD Phase 1 - Drop Targeting (Cluster B)', () => {
    // --- Constants --------------------------------------------------------
    describe('exported constants', () => {
        it('exposes the drop targeting constants', () => {
            const dnd = loadModule();
            assert.strictEqual(dnd.DROP_ZONE_HIGHLIGHT_OPACITY, 0.15);
            assert.strictEqual(dnd.DROP_ZONE_HIGHLIGHT_COLOR_VALID, '#C6A15B');
            assert.strictEqual(dnd.DROP_ZONE_HIGHLIGHT_COLOR_INVALID, '#C64A4A');
            assert.strictEqual(dnd.SNAP_ANIMATION_DURATION_MS, 120);
            assert.strictEqual(dnd.INVALID_DROP_ZONE_CLASS, 'be-drop-zone-invalid');
            assert.strictEqual(dnd.VALID_DROP_ZONE_CLASS, 'be-drop-zone-valid');
        });
    });

    // --- jsdom behavior ---------------------------------------------------
    let dom;
    let window;
    let document;

    function loadModule() {
        const prev = global.window;
        global.window = {};
        try {
            delete require.cache[require.resolve('../../../js/dnd.js')];
            const m = require('../../../js/dnd.js');
            return m;
        } finally {
            global.window = prev;
        }
    }

    function boot() {
        dom = new JSDOM('<!DOCTYPE html><html><body><div id="layout-root"></div></body></html>', {
            url: 'http://localhost',
            runScripts: 'dangerously',
            resources: 'usable'
        });
        window = dom.window;
        document = window.document;
        global.window = window;
        global.document = document;
        global.Image = window.Image;
        global.Node = window.Node;

        window.DomManager = {
            getInstance: () => ({
                getLayoutRoot: () => ({
                    element: document.getElementById('layout-root')
                }),
                getLayerManager: () => ({
                    getLayerForElement: () => ({ isLocked: false })
                })
            })
        };
        window.getComputedStyle = () => ({ transform: 'none' });

        const code = fs.readFileSync(path.join(__dirname, '../../../js/dnd.js'), 'utf8');
        const script = document.createElement('script');
        script.textContent = code;
        document.head.appendChild(script);
    }

    function teardown() {
        delete global.window;
        delete global.document;
        delete global.Image;
        delete global.Node;
    }

    function pointer(type, target, x, y) {
        const ev = new window.MouseEvent(type, {
            bubbles: true,
            cancelable: true,
            clientX: x,
            clientY: y
        });
        Object.defineProperty(ev, 'target', { value: target, enumerable: true });
        return ev;
    }

    function makeWrapper(id, rect) {
        const wrapper = document.createElement('div');
        wrapper.className = 'be-section-wrapper';
        wrapper.id = id;
        wrapper.getBoundingClientRect = () => rect;
        Object.defineProperty(wrapper, 'offsetWidth', { value: rect.width, configurable: true });
        Object.defineProperty(wrapper, 'offsetHeight', { value: rect.height, configurable: true });
        document.getElementById('layout-root').appendChild(wrapper);
        return wrapper;
    }

    function rootRect() {
        const root = document.getElementById('layout-root');
        root.getBoundingClientRect = () => ({ left: 0, top: 0, right: 1000, bottom: 800, width: 1000, height: 800 });
        return root;
    }

    beforeEach(() => {
        boot();
        rootRect();
    });
    afterEach(() => {
        teardown();
    });

    it('creates the drop zone indicator element while a committed drag is active', () => {
        const wrapper = makeWrapper('dt-src', { left: 0, top: 0, width: 200, height: 100, right: 200, bottom: 100 });
        makeWrapper('dt-target', { left: 300, top: 0, width: 200, height: 100, right: 500, bottom: 100 });
        window.initDragAndDrop();

        document.getElementById('layout-root').dispatchEvent(pointer('pointerdown', wrapper, 10, 10));
        document.getElementById('layout-root').dispatchEvent(pointer('pointermove', wrapper, 60, 60));

        const indicator = document.getElementById('be-drop-zone-indicator');
        assert.ok(indicator, 'drop zone indicator exists during committed drag');

        document.getElementById('layout-root').dispatchEvent(pointer('pointerup', wrapper, 60, 60));

        assert.strictEqual(document.getElementById('be-drop-zone-indicator'), null, 'indicator removed after drop');
    });

    it('valid drop target gets gold highlight (valid class, no invalid class)', () => {
        const wrapper = makeWrapper('dt-valid-src', { left: 0, top: 0, width: 200, height: 100, right: 200, bottom: 100 });
        makeWrapper('dt-valid-target', { left: 300, top: 0, width: 200, height: 100, right: 500, bottom: 100 });
        window.initDragAndDrop();

        // Drag so the ghost (top-left at the pointer, 200x100 scaled) overlaps
        // the target wrapper (300..500 x 0..100): pointer at (350, 40).
        document.getElementById('layout-root').dispatchEvent(pointer('pointerdown', wrapper, 10, 10));
        document.getElementById('layout-root').dispatchEvent(pointer('pointermove', wrapper, 350, 40));

        const indicator = document.getElementById('be-drop-zone-indicator');
        assert.ok(indicator, 'indicator exists');
        assert.ok(indicator.classList.contains('be-drop-zone-valid'), 'valid class applied');
        assert.ok(!indicator.classList.contains('be-drop-zone-invalid'), 'invalid class absent');

        document.getElementById('layout-root').dispatchEvent(pointer('pointerup', wrapper, 350, 40));
    });

    it('drop outside container bounds gets invalid (red) indication', () => {
        const wrapper = makeWrapper('dt-invalid-src', { left: 0, top: 0, width: 200, height: 100, right: 200, bottom: 100 });
        window.initDragAndDrop();

        // Ghost (200x100 at pointer 950,750 -> 1150x850) exceeds the
        // container rect (0..1000 x 0..800): invalid.
        document.getElementById('layout-root').dispatchEvent(pointer('pointerdown', wrapper, 10, 10));
        document.getElementById('layout-root').dispatchEvent(pointer('pointermove', wrapper, 950, 750));

        const indicator = document.getElementById('be-drop-zone-indicator');
        assert.ok(indicator, 'indicator exists');
        assert.ok(indicator.classList.contains('be-drop-zone-invalid'), 'invalid class applied');
        assert.ok(!indicator.classList.contains('be-drop-zone-valid'), 'valid class absent');

        document.getElementById('layout-root').dispatchEvent(pointer('pointerup', wrapper, 950, 750));
    });

    it('ghost border color changes to gold for a valid target', () => {
        const wrapper = makeWrapper('dt-ghost-src', { left: 0, top: 0, width: 200, height: 100, right: 200, bottom: 100 });
        makeWrapper('dt-ghost-target', { left: 300, top: 0, width: 200, height: 100, right: 500, bottom: 100 });
        window.initDragAndDrop();

        document.getElementById('layout-root').dispatchEvent(pointer('pointerdown', wrapper, 10, 10));
        document.getElementById('layout-root').dispatchEvent(pointer('pointermove', wrapper, 350, 40));

        const ghost = document.querySelector('.be-drag-ghost');
        assert.ok(ghost, 'ghost exists');
        // jsdom normalizes colors to rgb(): #C6A15B -> rgb(198, 161, 91)
        assert.strictEqual(ghost.style.getPropertyValue('border-color'), 'rgb(198, 161, 91)', 'ghost border is gold for valid target');

        document.getElementById('layout-root').dispatchEvent(pointer('pointerup', wrapper, 350, 40));
    });

    it('ghost border color changes to red for an invalid position', () => {
        const wrapper = makeWrapper('dt-ghost-invalid-src', { left: 0, top: 0, width: 200, height: 100, right: 200, bottom: 100 });
        window.initDragAndDrop();

        document.getElementById('layout-root').dispatchEvent(pointer('pointerdown', wrapper, 10, 10));
        document.getElementById('layout-root').dispatchEvent(pointer('pointermove', wrapper, 950, 750));

        const ghost = document.querySelector('.be-drag-ghost');
        assert.ok(ghost, 'ghost exists');
        // jsdom normalizes colors to rgb(): #C64A4A -> rgb(198, 74, 74)
        assert.strictEqual(ghost.style.getPropertyValue('border-color'), 'rgb(198, 74, 74)', 'ghost border is red for invalid position');

        document.getElementById('layout-root').dispatchEvent(pointer('pointerup', wrapper, 950, 750));
    });

    it('applies the snap-to-slot transition on the wrapper at drop', () => {
        const wrapper = makeWrapper('dt-snap-src', { left: 0, top: 0, width: 200, height: 100, right: 200, bottom: 100 });
        window.initDragAndDrop();

        // Grab at (10,10) -> offset (10,10). Pointer (100,77): content-space
        // (90,67) snaps to (96,64); wrapper starts at 0,0 so dx/dy != 0.
        document.getElementById('layout-root').dispatchEvent(pointer('pointerdown', wrapper, 10, 10));
        document.getElementById('layout-root').dispatchEvent(pointer('pointermove', wrapper, 100, 77));

        // The transition is applied by finalizeDrop on release (the wrapper
        // then animates to the snapped slot).
        document.getElementById('layout-root').dispatchEvent(pointer('pointerup', wrapper, 100, 77));

        const transition = wrapper.style.getPropertyValue('transition');
        assert.ok(transition.includes('left'), 'transition includes left');
        assert.ok(transition.includes('top'), 'transition includes top');
        assert.ok(transition.includes('120ms'), 'transition duration is 120ms (SNAP_ANIMATION_DURATION_MS)');

        // The wrapper lands exactly on the ghost's snapped slot (zero jump).
        assert.strictEqual(wrapper.style.getPropertyValue('left'), '96px');
        assert.strictEqual(wrapper.style.getPropertyValue('top'), '64px');
    });

    it('removes the drop zone indicator on cancel (pointercancel)', () => {
        const wrapper = makeWrapper('dt-cancel-src', { left: 0, top: 0, width: 200, height: 100, right: 200, bottom: 100 });
        window.initDragAndDrop();

        document.getElementById('layout-root').dispatchEvent(pointer('pointerdown', wrapper, 10, 10));
        document.getElementById('layout-root').dispatchEvent(pointer('pointermove', wrapper, 60, 60));
        assert.ok(document.getElementById('be-drop-zone-indicator'), 'indicator exists mid-drag');

        document.getElementById('layout-root').dispatchEvent(pointer('pointercancel', wrapper, 60, 60));
        assert.strictEqual(document.getElementById('be-drop-zone-indicator'), null, 'indicator removed on cancel');
    });

    it('no drop zone indicator is created for a below-threshold (uncommitted) drag', () => {
        const wrapper = makeWrapper('dt-subthreshold-src', { left: 0, top: 0, width: 200, height: 100, right: 200, bottom: 100 });
        window.initDragAndDrop();

        document.getElementById('layout-root').dispatchEvent(pointer('pointerdown', wrapper, 10, 10));
        // 2px move — below the 4px commit threshold.
        document.getElementById('layout-root').dispatchEvent(pointer('pointermove', wrapper, 12, 11));

        assert.strictEqual(document.getElementById('be-drop-zone-indicator'), null, 'no indicator before commit');

        document.getElementById('layout-root').dispatchEvent(pointer('pointerup', wrapper, 12, 11));
    });
});
