const assert = require('assert');
const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');
require("fake-indexeddb/auto");

describe('Ability Separation', () => {
    let window, document;

    before(() => {
        const dom = new JSDOM(`<!DOCTYPE html>
        <html>
            <body>
                <div id="print-layout-wrapper"></div>
                <div class="ct-quick-info">
                    <section id="abilities-parent">
                        <div class="ct-quick-info__ability ct-quick-info__ability--str">
                            <div class="ct-quick-info__ability-name">STR</div>
                            <div class="ct-quick-info__ability-value">18</div>
                        </div>
                        <div class="ct-quick-info__ability ct-quick-info__ability--dex">
                            <div class="ct-quick-info__ability-name">DEX</div>
                            <div class="ct-quick-info__ability-value">14</div>
                        </div>
                    </section>
                </div>
            </body>
        </html>`, {
            url: 'https://www.dndbeyond.com/characters/123',
            runScripts: "dangerously",
            resources: "usable"
        });
        window = dom.window;
    const { indexedDB, IDBKeyRange } = require('fake-indexeddb');
    window.indexedDB = indexedDB;
    window.IDBKeyRange = IDBKeyRange;
    global.indexedDB = indexedDB;
    global.IDBKeyRange = IDBKeyRange;
        document = window.document;
        
        // Mock chrome
        window.chrome = {
            runtime: {
                getURL: (path) => `chrome-extension://mock/${path}`
            },
            storage: {
                local: { get: () => {}, set: () => {} }
            }
        };

        // Set test mode to skip IIFE execution automatically
        window.__DDB_TEST_MODE__ = true;

        // Load modules manually into window context
        const wrapperCode = fs.readFileSync(path.resolve(__dirname, '../../js/dom/element_wrapper.js'), 'utf8');
        const managerCode = fs.readFileSync(path.resolve(__dirname, '../../js/dom/dom_manager.js'), 'utf8');
        const mainCode = fs.readFileSync(path.resolve(__dirname, '../../js/main.js'), 'utf8');
        const sectionUtils = fs.readFileSync(path.resolve(__dirname, '../../js/section_utils.js'), 'utf8');
        const printStyles = fs.readFileSync(path.resolve(__dirname, '../../js/print_styles.js'), 'utf8');
        const layoutOps = fs.readFileSync(path.resolve(__dirname, '../../js/layout_ops.js'), 'utf8');
        const filters = fs.readFileSync(path.resolve(__dirname, '../../js/filters.js'), 'utf8');
        const spellsUi = fs.readFileSync(path.resolve(__dirname, '../../js/spells_ui.js'), 'utf8');
        const modals = fs.readFileSync(path.resolve(__dirname, '../../js/modals.js'), 'utf8');
        const shapePicker = fs.readFileSync(path.resolve(__dirname, '../../js/shape_picker.js'), 'utf8');
        const propertiesPanel = fs.readFileSync(path.resolve(__dirname, '../../js/properties_panel.js'), 'utf8');
        const controls = fs.readFileSync(path.resolve(__dirname, '../../js/controls.js'), 'utf8');
        const layoutScan = fs.readFileSync(path.resolve(__dirname, '../../js/layout_scan.js'), 'utf8');
        const layoutApply = fs.readFileSync(path.resolve(__dirname, '../../js/layout_apply.js'), 'utf8');
        const persistence = fs.readFileSync(path.resolve(__dirname, '../../js/persistence.js'), 'utf8');
        const sectionCloning = fs.readFileSync(path.resolve(__dirname, '../../js/section_cloning.js'), 'utf8');
        // js/shape_orchestration.js owns createShape / createDraggableContainer since track
        // refactor_main_js_monolith_20261117 (Candidate A). main.js resolves window.Shapes at CALL
        // time, so a harness that evals main.js without this module gets `undefined is not a
        // function` from the very call sites it is testing. Boot it immediately before main.js,
        // exactly as js/background.js does in production.
        const shapeOrchestration = fs.readFileSync(path.resolve(__dirname, '../../js/shape_orchestration.js'), 'utf8');

        const script = document.createElement('script');
        script.textContent = `
            ${wrapperCode}
            ${managerCode}
            ${printStyles}
            ${modals}
            ${propertiesPanel}
            ${layoutScan}
            ${layoutApply}
            ${persistence}
            ${controls}
            ${shapePicker}
            ${spellsUi}
            ${filters}
            ${layoutOps}
            ${sectionCloning}
            ${sectionUtils}
            ${shapeOrchestration}
            ${mainCode}
        `;
        document.body.appendChild(script);
        
    });

    it('should separate abilities and remove parent section', () => {
        window.__MOCK_REMOVE_SPECIFIC_SVGS__ = () => {}; // No-op
        
        // Execute the function
        window.separateAbilities();

        const layoutRoot = document.getElementById('print-layout-wrapper');
        const sections = layoutRoot.querySelectorAll('.print-section-container');
        
        assert.strictEqual(sections.length, 2);
        
        const strSection = document.getElementById('section-Ability-STR');
        assert.ok(strSection, 'STR section should exist');
        
        // Check content moved
        const strValue = strSection.querySelector('.ct-quick-info__ability-value');
        assert.strictEqual(strValue.textContent, '18');

        // Check original container is empty (elements moved)
        const originalAbilities = document.querySelectorAll('.ct-quick-info .ct-quick-info__ability');
        assert.strictEqual(originalAbilities.length, 0, 'Original elements should have been moved');

        // Check parent section removed
        const parent = document.getElementById('abilities-parent');
        assert.strictEqual(parent, null, 'Parent section should have been destroyed');
    });
});
