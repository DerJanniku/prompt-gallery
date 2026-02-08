import { initTheme, toggleTheme } from './modules/theme.js';
import { toggleLang } from './modules/i18n.js';
import { initStorage, updateFilters, exportPrompts, importPrompts } from './modules/storage.js';
import { state } from './modules/state.js';
import { renderApp, renderForm, showToast, initUI } from './modules/ui.js';

document.addEventListener('DOMContentLoaded', async () => {
    console.log('App initialized');
    try {
        // 0. Initialize UI Elements
        initUI();
        console.log('UI initialized');

        // 1. Attach Global Event Listeners IMMEDIATELY
        const themeBtn = document.getElementById('theme-toggle');
        const langBtn = document.getElementById('lang-toggle');
        const addBtn = document.getElementById('add-prompt-button');

        if (themeBtn) themeBtn.addEventListener('click', () => { console.log('Theme toggle clicked'); toggleTheme(); });
        else console.error('Theme toggle button not found');

        if (langBtn) langBtn.addEventListener('click', () => { console.log('Lang toggle clicked'); toggleLang(); });
        else console.error('Lang toggle button not found');

        if (addBtn) addBtn.addEventListener('click', () => { console.log('Add prompt clicked'); renderForm(); });
        else console.error('Add prompt button not found');

        // Export / Import logic listeners
        document.body.addEventListener('click', (e) => {
            if (e.target.id === 'export-btn') exportPrompts();
            if (e.target.id === 'import-btn') {
                const importInput = document.getElementById('import-file');
                if (importInput) importInput.click();
            }
        });

        document.body.addEventListener('change', async (e) => {
            if (e.target.id === 'import-file') {
                const file = e.target.files[0];
                if (!file) return;
                const text = await file.text();
                if (importPrompts(text)) {
                    showToast('Import successful', 'success');
                } else {
                    showToast('Import failed', 'error');
                }
            }
        });

        // Search functionality
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                state.searchQuery = e.target.value;
                updateFilters();
            });
        }

        // 2. Initialize Logic (Async)
        console.log('Initializing logic...');
        state.subscribe(() => renderApp());

        initTheme();

        // Render empty state or initial state immediately to clear "Loading..." if possible,
        // or just wait for storage.
        renderApp();

        console.log('Initializing storage...');
        try {
            await initStorage(); // This might take time, but buttons work now!
            console.log('Storage initialized');
        } catch (err) {
            console.error('Storage init failed:', err);
        }

        // Handle browser navigation (basic)
        window.addEventListener('popstate', () => {
            renderApp();
        });
    } catch (e) {
        console.error('Initialization failed:', e);
    }
});