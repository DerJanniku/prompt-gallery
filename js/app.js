import { initTheme, toggleTheme } from './modules/theme.js';
import { toggleLang } from './modules/i18n.js';
import { initStorage, updateFilters, exportPrompts, importPrompts } from './modules/storage.js';
import { renderApp, renderForm, showToast } from './modules/ui.js';

document.addEventListener('DOMContentLoaded', async () => {
    // 1. Initialize State and Storage
    await initStorage();
    initTheme();

    // 2. Subscribe UI to state changes
    state.subscribe(() => {
        renderApp();
    });

    // 3. Initial Render
    renderApp();

    // 4. Global Event Listeners
    document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
    document.getElementById('lang-toggle').addEventListener('click', toggleLang);
    document.getElementById('add-prompt-button').addEventListener('click', () => renderForm());

    // Export / Import logic
    document.body.addEventListener('click', (e) => {
        if (e.target.id === 'export-btn') exportPrompts();
        if (e.target.id === 'import-btn') document.getElementById('import-file').click();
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
    searchInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value;
        updateFilters();
    });

    // Handle browser navigation (basic)
    window.addEventListener('popstate', () => {
        renderApp();
    });
});