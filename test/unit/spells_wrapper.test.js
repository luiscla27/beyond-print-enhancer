const assert = require('assert');
const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');
require("fake-indexeddb/auto");

describe('Spells Node Wrapping Logic', function() {
  let window, document;

  before(async function() {
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <body>
          <div class="ct-character-sheet-desktop">
            <nav><button class="styles_tabButton--active">Spells</button></nav>
            <div class="sheet-body">
              <div class="ct-subsections">
                <div class="ct-primary-box">
                  <button>Manage Spells</button>
                </div>
              </div>
            </div>
          </div>
        </body>
      </html>
    `;
    const dom = new JSDOM(htmlContent, {
      url: "https://www.dndbeyond.com/characters/12345",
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

    // Inject main.js logic
    window.__DDB_TEST_MODE__ = true;
    let mainJs = fs.readFileSync(path.resolve(__dirname, '../../js/main.js'), 'utf8');
    // js/shape_orchestration.js owns createDraggableContainer since track
    // refactor_main_js_monolith_20261117; main.js resolves window.Shapes at CALL time, so this
    // module must be booted immediately before main.js (js/background.js production order).
    let shapeOrchestration = fs.readFileSync(path.resolve(__dirname, '../../js/shape_orchestration.js'), 'utf8');
    const sectionUtils = fs.readFileSync(path.resolve(__dirname, '../../js/section_utils.js'), 'utf8');
const layoutOps = fs.readFileSync(path.resolve(__dirname, '../../js/layout_ops.js'), 'utf8');
const spellsUi = fs.readFileSync(path.resolve(__dirname, '../../js/spells_ui.js'), 'utf8');

    const printStyles = fs.readFileSync(path.resolve(__dirname, '../../js/print_styles.js'), 'utf8');
    let elementWrapper = fs.readFileSync(path.resolve(__dirname, '../../js/dom/element_wrapper.js'), 'utf8');
    let domManager = fs.readFileSync(path.resolve(__dirname, '../../js/dom/dom_manager.js'), 'utf8');
    
    const scriptEl = document.createElement('script');
    scriptEl.textContent = printStyles + '\n' + sectionUtils + '\n' + elementWrapper + '\n' + domManager + '\n' + layoutOps + '\n' + spellsUi + '\n' + shapeOrchestration + '\n' + mainJs;
    document.body.appendChild(scriptEl);
    
    // Mock navToSection to do nothing (we already have the DOM in Spells state)
    window.navToSection = () => Promise.resolve();
    
    // Ensure visibility for getComputedStyle
    const box = document.querySelector('.ct-primary-box');
    box.style.display = 'block';
    
    await new Promise(r => setTimeout(r, 100));
  });

  it('should wrap the live Spells node in a draggable container', async function() {
      // Trigger injection
      await window.injectClonesIntoSpellsView();
      
      const spellsContainer = document.querySelector('#section-Spells');
      assert.ok(spellsContainer, 'Should create a container with ID section-Spells');
      assert.ok(spellsContainer.classList.contains('print-section-container'), 'Should have print-section-container class');
      
      const wrapper = spellsContainer.closest('.be-section-wrapper');
      assert.ok(wrapper, 'Wrapper should exist');
      assert.strictEqual(wrapper.id, 'section-Spells-wrapper');
      assert.strictEqual(wrapper.dataset.title, 'Spells');

      const spellsNode = spellsContainer.querySelector('.ct-primary-box');
      assert.ok(spellsNode, 'Spells node should be inside the container');
      assert.ok(spellsNode.innerHTML.includes('Manage Spells'), 'Spells content should be preserved');
      
      const header = wrapper.querySelector('.print-section-header');
      assert.strictEqual(header, null, 'Header should be removed');
  });
});
