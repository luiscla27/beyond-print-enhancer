const assert = require('assert');
const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');
require("fake-indexeddb/auto");

const mainJsPath = path.resolve(__dirname, '../../js/main.js');
const mainJsContent = fs.readFileSync(mainJsPath, 'utf8');
const shapeOrchestrationPath = path.resolve(__dirname, '../../js/shape_orchestration.js');
const shapeOrchestrationContent = fs.readFileSync(shapeOrchestrationPath, 'utf8');

const elementWrapperPath = path.resolve(__dirname, '../../js/dom/element_wrapper.js');
const domManagerPath = path.resolve(__dirname, '../../js/dom/dom_manager.js');
const elementWrapperContent = fs.readFileSync(elementWrapperPath, 'utf8');
const domManagerContent = fs.readFileSync(domManagerPath, 'utf8');
const contextMenuPath = path.resolve(__dirname, '../../js/context_menu.js');
const contextMenuContent = fs.readFileSync(contextMenuPath, 'utf8');
const assetCatalogPath = path.resolve(__dirname, '../../js/asset_catalog.js');
const assetCatalogContent = fs.readFileSync(assetCatalogPath, 'utf8');
const storagePath = path.resolve(__dirname, '../../js/storage.js');
const storageContent = fs.readFileSync(storagePath, 'utf8');
const imageProcessorPath = path.resolve(__dirname, '../../js/image_processor.js');
const imageProcessorContent = fs.readFileSync(imageProcessorPath, 'utf8');
const sectionUtilsPath = path.resolve(__dirname, '../../js/section_utils.js');
const sectionUtilsContent = fs.readFileSync(sectionUtilsPath, 'utf8');
const sectionCloningPath = path.resolve(__dirname, '../../js/section_cloning.js');
const sectionCloningContent = fs.readFileSync(sectionCloningPath, 'utf8');
const layoutOpsPath = path.resolve(__dirname, '../../js/layout_ops.js');
const layoutOpsContent = fs.readFileSync(layoutOpsPath, 'utf8');
const filtersPath = path.resolve(__dirname, '../../js/filters.js');
const filtersContent = fs.readFileSync(filtersPath, 'utf8');
const spellsUiPath = path.resolve(__dirname, '../../js/spells_ui.js');
const spellsUiContent = fs.readFileSync(spellsUiPath, 'utf8');
const modalsPath = path.resolve(__dirname, '../../js/modals.js');
const modalsContent = fs.readFileSync(modalsPath, 'utf8');
const shapePickerPath = path.resolve(__dirname, '../../js/shape_picker.js');
const shapePickerContent = fs.readFileSync(shapePickerPath, 'utf8');
const propertiesPanelPath = path.resolve(__dirname, '../../js/properties_panel.js');
const propertiesPanelContent = fs.readFileSync(propertiesPanelPath, 'utf8');
const controlsPath = path.resolve(__dirname, '../../js/controls.js');
const controlsContent = fs.readFileSync(controlsPath, 'utf8');
const layoutScanPath = path.resolve(__dirname, '../../js/layout_scan.js');
const layoutScanContent = fs.readFileSync(layoutScanPath, 'utf8');
const layoutApplyPath = path.resolve(__dirname, '../../js/layout_apply.js');
const layoutApplyContent = fs.readFileSync(layoutApplyPath, 'utf8');
const persistencePath = path.resolve(__dirname, '../../js/persistence.js');
const persistenceContent = fs.readFileSync(persistencePath, 'utf8');

const printStylesPath = path.resolve(__dirname, '../../js/print_styles.js');
const printStylesContent = fs.readFileSync(printStylesPath, 'utf8');




describe('Storage Layer', function() {
  let window, Storage;
  const characterId = '12345';
  const testData = {
    version: '1.0.0',
    sections: { 'actions': {} }
  };

    before(async function() {
        const dom = new JSDOM(`<!DOCTYPE html><html><body></body></html>`, {
          url: "http://localhost",
          runScripts: "dangerously"
        });
        window = dom.window;

    const { indexedDB, IDBKeyRange } = require('fake-indexeddb');
    window.indexedDB = indexedDB;
    window.IDBKeyRange = IDBKeyRange;
    global.indexedDB = indexedDB;
    global.IDBKeyRange = IDBKeyRange;
    window.__DDB_TEST_MODE__ = true;
    window.eval(elementWrapperContent);
    window.eval(domManagerContent);
    window.eval(contextMenuContent);
    window.eval(assetCatalogContent);
    window.eval(storageContent);
window.eval(imageProcessorContent);
window.eval(printStylesContent);
window.eval(sectionUtilsContent);
    window.eval(modalsContent);
    window.eval(propertiesPanelContent);
    window.eval(layoutScanContent);
    window.eval(layoutApplyContent);
    window.eval(persistenceContent);
    window.eval(controlsContent);
    window.eval(shapePickerContent);
    window.eval(spellsUiContent);
    window.eval(filtersContent);
    window.eval(layoutOpsContent);
    window.eval(sectionCloningContent);
    window.eval(shapeOrchestrationContent);
    window.eval(mainJsContent);
    Storage = window.Storage;
    await Storage.init();
  });

  it('should save and load layout data', async function() {
    await Storage.saveLayout(characterId, testData);
    const loadedData = await Storage.loadLayout(characterId);
    // loadedData is stamped with the CURRENT schema version and gains shapeLayers via
    // migration; the assertion reads the constant so a legitimate bump does not have to
    // be copied into this file (it did not, at 1.6.0 — AC-7's `borderSvg` field).
    assert.strictEqual(loadedData.characterId, characterId);
    assert.strictEqual(loadedData.version, Storage.SCHEMA_VERSION);
    assert.ok(Array.isArray(loadedData.shapeLayers));
  });

  it('should return undefined for non-existent character', async function() {
    const loadedData = await Storage.loadLayout('non-existent');
    assert.strictEqual(loadedData, undefined);
  });

  it('should save and load global layout data', async function() {
    const globalData = { version: '1.5.0', sections: { 'test': {} }, shapeLayers: [] };
    await Storage.saveGlobalLayout(globalData);
    const loadedData = await Storage.loadGlobalLayout();
    
    assert.strictEqual(loadedData.characterId, 'GLOBAL');
    assert.strictEqual(loadedData.version, Storage.SCHEMA_VERSION);
    assert.deepStrictEqual(loadedData.sections, globalData.sections);
    assert.deepStrictEqual(loadedData.shapeLayers, globalData.shapeLayers);
  });

  it('should persist border style in section data', async function() {
    const borderData = {
      version: '1.2.0',
      sections: {
        'section-Actions': { borderStyle: 'ability_border' },
        'section-Spells': { borderStyle: 'no-border' }
      },
      clones: [
        { id: 'clone-1', borderStyle: 'spikes_border' }
      ]
    };
    await Storage.saveLayout('border-test', borderData);
    const loadedData = await Storage.loadLayout('border-test');
    assert.strictEqual(loadedData.sections['section-Actions'].borderStyle, 'ability_border');
    assert.strictEqual(loadedData.sections['section-Spells'].borderStyle, 'no-border');
    assert.strictEqual(loadedData.clones[0].borderStyle, 'spikes_border');
  });
});
