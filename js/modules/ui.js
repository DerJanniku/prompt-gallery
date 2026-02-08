import { state } from './state.js';
import { getTranslation } from './i18n.js';
import { savePrompt, deletePrompt, updateFilters } from './storage.js';

const gridContainer = document.getElementById('prompts-grid-container');
const filterContainer = document.getElementById('filter-container');
const toastContainer = document.getElementById('toast-container');

export const renderApp = () => {
    updateStaticText();
    renderFilters();
    renderGrid();
};

const updateStaticText = () => {
    document.getElementById('app-title').textContent = getTranslation('appTitle');
    document.getElementById('footer-text').textContent = getTranslation('footerText');

    // Add export/import buttons to footer if not present
    let footerActions = document.getElementById('footer-actions');
    if (!footerActions) {
        footerActions = document.createElement('div');
        footerActions.id = 'footer-actions';
        footerActions.style.marginTop = '1rem';
        footerActions.style.display = 'flex';
        footerActions.style.justifyContent = 'center';
        footerActions.style.gap = '1rem';
        document.querySelector('footer').appendChild(footerActions);
    }

    footerActions.innerHTML = `
        <button class="btn-secondary" id="export-btn" style="padding: 0.4rem 0.8rem; font-size: 0.75rem;">${getTranslation('export')}</button>
        <button class="btn-secondary" id="import-btn" style="padding: 0.4rem 0.8rem; font-size: 0.75rem;">${getTranslation('import')}</button>
        <input type="file" id="import-file" style="display: none;" accept=".json">
    `;

    document.getElementById('add-prompt-button').textContent = getTranslation('addPrompt');
    document.getElementById('search-input').placeholder = getTranslation('searchPlaceholder');
    document.getElementById('lang-toggle').textContent = state.currentLang === 'en' ? 'Deutsch' : 'English';
};

const renderFilters = () => {
    const tags = [...new Set(state.prompts.flatMap(p => p.tags))].sort();
    let html = '<div class="filter-bar">';

    // Favorites Toggle
    html += `
        <span class="filter-tag ${state.showFavoritesOnly ? 'active' : ''}" id="fav-filter-toggle" style="border-color: #eab308;">
            ⭐ ${getTranslation('favoritesOnly')}
        </span>
        <div style="width: 1px; height: 24px; background: var(--border); margin: 0 0.5rem;"></div>
    `;

    tags.forEach(tag => {
        const isActive = state.activeTags.has(tag);
        html += `<span class="filter-tag ${isActive ? 'active' : ''}" data-tag="${tag}">${tag}</span>`;
    });
    html += '</div>';
    filterContainer.innerHTML = html;

    document.getElementById('fav-filter-toggle').addEventListener('click', () => {
        state.showFavoritesOnly = !state.showFavoritesOnly;
        updateFilters();
    });

    filterContainer.querySelectorAll('.filter-tag[data-tag]').forEach(el => {
        el.addEventListener('click', () => {
            const tag = el.dataset.tag;
            if (state.activeTags.has(tag)) state.activeTags.delete(tag);
            else state.activeTags.add(tag);
            updateFilters();
        });
    });
};

const renderGrid = () => {
    let html = `<div class="prompt-grid">`;
    state.filteredPrompts.forEach(p => {
        const isFav = state.favorites.has(p.filePath);
        html += `
            <div class="prompt-card" data-id="${p.filePath}">
                <div class="card-header" style="display: flex; justify-content: space-between; align-items: flex-start;">
                    <h3 style="flex: 1;">${p.title}</h3>
                    <button class="fav-btn" data-id="${p.filePath}" style="background: none; padding: 0.2rem; margin-left:1rem; font-size: 1.25rem;">
                        ${isFav ? '⭐' : '☆'}
                    </button>
                </div>
                <p>${p.description}</p>
                <div class="tags-container">
                    ${p.tags.map(t => `<span class="tag">${t}</span>`).join('')}
                </div>
            </div>
        `;
    });
    html += `</div>`;
    gridContainer.innerHTML = html;

    gridContainer.querySelectorAll('.prompt-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (e.target.closest('.fav-btn')) {
                import('./storage.js').then(m => m.toggleFavorite(card.dataset.id));
                return;
            }
            renderDetail(card.dataset.id);
        });
    });
};

export const renderDetail = (id) => {
    const p = state.prompts.find(item => item.filePath === id);
    const isLocal = id.startsWith('local/');

    gridContainer.innerHTML = `
        <div class="prompt-detail">
            <div class="form-actions" style="margin-bottom: 2rem; justify-content: space-between;">
                <button class="btn-secondary" onclick="window.location.reload()">${getTranslation('back')}</button>
                <div style="display: flex; gap: 0.5rem;">
                    ${isLocal ? `<button class="btn-secondary" id="edit-btn">Edit</button>` : ''}
                    ${isLocal ? `<button class="btn-secondary" id="delete-btn" style="color: #ef4444;">Delete</button>` : ''}
                    <button class="btn-primary" id="copy-btn">${getTranslation('copy')}</button>
                </div>
            </div>
            <div class="prompt-content-view">
                <h2 style="font-size: 2rem; margin-bottom: 0.5rem;">${p.title}</h2>
                <p style="font-style: italic; color: var(--text-muted); margin-bottom: 1.5rem;">${p.description}</p>
                <div class="tags-container" style="margin-bottom: 2rem;">
                    ${p.tags.map(t => `<span class="tag">${t}</span>`).join('')}
                </div>
                <div style="background: var(--bg); padding: 2rem; border-radius: var(--radius-md); white-space: pre-wrap; font-family: monospace; border: 1px solid var(--border);">
                    ${p.content}
                </div>
            </div>
        </div>
    `;

    document.getElementById('copy-btn').addEventListener('click', () => {
        navigator.clipboard.writeText(p.content);
        showToast(getTranslation('copied'), 'success');
    });

    if (isLocal) {
        document.getElementById('delete-btn').addEventListener('click', () => {
            if (confirm(getTranslation('confirmDelete'))) {
                deletePrompt(id);
                showToast(getTranslation('deleted'), 'success');
                renderApp();
            }
        });
        document.getElementById('edit-btn').addEventListener('click', () => renderForm(p));
    }
};

export const renderForm = (existing = null) => {
    gridContainer.innerHTML = `
        <div class="prompt-form-container">
            <h2>${existing ? getTranslation('editPromptTitle') : getTranslation('newPromptTitle')}</h2>
            <form id="new-prompt-form">
                <div class="form-group">
                    <label>${getTranslation('titleLabel')}</label>
                    <input type="text" id="p-title" value="${existing?.title || ''}" required>
                </div>
                <div class="form-group">
                    <label>${getTranslation('descriptionLabel')}</label>
                    <input type="text" id="p-desc" value="${existing?.description || ''}" required>
                </div>
                <div class="form-group">
                    <label>${getTranslation('contentLabel')}</label>
                    <textarea id="p-content" rows="8" required>${existing?.content || ''}</textarea>
                </div>
                <div class="form-group">
                    <label>${getTranslation('tagsLabel')}</label>
                    <input type="text" id="p-tags" value="${existing?.tags.join(', ') || ''}" placeholder="AI, Writing, Code">
                </div>
                <div class="form-actions">
                    <button type="button" class="btn-secondary" id="cancel-form">${getTranslation('cancel')}</button>
                    <button type="submit" class="btn-primary">${getTranslation('savePrompt')}</button>
                </div>
            </form>
        </div>
    `;

    document.getElementById('cancel-form').addEventListener('click', renderApp);

    document.getElementById('new-prompt-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const tags = document.getElementById('p-tags').value.split(',').map(t => t.trim()).filter(t => t);
        const prompt = {
            title: document.getElementById('p-title').value,
            description: document.getElementById('p-desc').value,
            content: document.getElementById('p-content').value,
            tags,
            filePath: existing ? existing.filePath : `local/${Date.now()}.md`
        };
        savePrompt(prompt);
        showToast(getTranslation('saveSuccess'), 'success');
        renderApp();
    });
};

export const showToast = (message, type = 'success') => {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${message}</span>`;
    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
};
