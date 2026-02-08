import { state } from './state.js';
import { getTranslation } from './i18n.js';
import { deletePrompt, savePrompt, toggleFavorite, updateFilters } from './storage.js';

let gridContainer;
let filterContainer;
let toastContainer;

export const initUI = () => {
    gridContainer = document.getElementById('prompts-grid-container');
    filterContainer = document.getElementById('filter-container');
    toastContainer = document.getElementById('toast-container');

    if (!gridContainer || !filterContainer || !toastContainer) {
        console.error('Critical UI elements missing!', { gridContainer, filterContainer, toastContainer });
    }
};

export const renderApp = () => {
    if (!gridContainer) initUI();
    console.log('Rendering App...');
    try {
        updateStaticText();
        renderFilters();
        renderGrid();
    } catch (e) {
        console.error('Error rendering app:', e);
    }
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
    document.getElementById('add-prompt-button').style.display = state.isLocked ? 'none' : 'block';

    document.getElementById('search-input').placeholder = getTranslation('searchPlaceholder');
    document.getElementById('lang-toggle').textContent = state.currentLang === 'en' ? 'Deutsch' : 'English';

    // Inject Settings Button if missing
    if (!document.getElementById('settings-btn')) {
        const settingsBtn = document.createElement('button');
        settingsBtn.id = 'settings-btn';
        settingsBtn.textContent = '⚙️';
        settingsBtn.ariaLabel = 'Settings';
        document.querySelector('nav').appendChild(settingsBtn);
        settingsBtn.addEventListener('click', renderSettingsModal);
    }
};

const renderSettingsModal = () => {
    const modal = document.createElement('div');
    modal.className = 'modal-backdrop';

    // Define Color Palettes
    const palettes = [
        { color: '#6366f1', name: 'Indigo' },
        { color: '#ec4899', name: 'Pink' },
        { color: '#10b981', name: 'Emerald' },
        { color: '#f59e0b', name: 'Amber' },
        { color: '#3b82f6', name: 'Blue' }
    ];

    modal.innerHTML = `
        <div class="modal-content">
            <h2>${getTranslation('settingsTitle') || 'Control Center'}</h2>
            
            <div class="setting-group">
                <label>👤 Profile</label>
                <div class="profile-grid">
                    <div class="profile-card ${state.currentProfile === 'personal' ? 'active' : ''}" data-value="personal">
                        <span class="profile-icon">🏠</span>
                        <span class="profile-name">Personal</span>
                    </div>
                    <div class="profile-card ${state.currentProfile === 'work' ? 'active' : ''}" data-value="work">
                        <span class="profile-icon">💼</span>
                        <span class="profile-name">Work</span>
                    </div>
                    <div class="profile-card ${state.currentProfile === 'family' ? 'active' : ''}" data-value="family">
                        <span class="profile-icon">👨‍👩‍👧‍👦</span>
                        <span class="profile-name">Family</span>
                    </div>
                </div>
            </div>

            <div class="setting-group">
                <label>🎨 Theme</label>
                <div class="color-grid">
                    ${palettes.map(p => `
                        <div class="color-option ${state.brandingColor === p.color ? 'active' : ''}" 
                             style="background-color: ${p.color};" 
                             data-color="${p.color}"
                             title="${p.name}">
                        </div>
                    `).join('')}
                    <input type="color" id="custom-color-input" class="color-option" value="${state.brandingColor}" style="padding:0; border:none; width:36px; height:36px;">
                </div>
            </div>

            <div class="setting-group" style="display:flex; justify-content:space-between; align-items:center;">
                <label style="margin:0;">🔒 Kiosk Mode (Read-Only)</label>
                <label class="switch">
                    <input type="checkbox" id="kiosk-toggle" ${state.isLocked ? 'checked' : ''}>
                    <span class="slider round"></span>
                </label>
            </div>

            <div class="form-actions" style="margin-top:2rem; display: flex; gap: 1rem;">
                <button class="btn-primary" id="close-settings" style="flex: 2;">Done</button>
                <button class="btn-secondary" id="logout-btn" style="flex: 1; background: #ef4444; color: white;">Logout 🚪</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    // Event Listeners
    document.getElementById('close-settings').addEventListener('click', () => modal.remove());

    document.getElementById('logout-btn').addEventListener('click', () => {
        if (confirm('Are you sure you want to log out?')) {
            localStorage.removeItem('auth_token');
            window.location.href = '/login.html';
        }
    });

    // Profile Switching
    modal.querySelectorAll('.profile-card').forEach(card => {
        card.addEventListener('click', () => {
            const newVal = card.dataset.value;
            if (state.currentProfile !== newVal) {
                state.currentProfile = newVal;
                localStorage.setItem('currentProfile', state.currentProfile);
                import('./storage.js').then(m => m.initStorage());
                modal.remove();
                showToast(`Switched to ${newVal} profile`);
            }
        });
    });

    // Color Switching
    modal.querySelectorAll('.color-option[data-color]').forEach(opt => {
        opt.addEventListener('click', () => {
            const newColor = opt.dataset.color;
            updateThemeColor(newColor);
            // Re-render modal to show active state (lazy way) or toggle class
            modal.querySelectorAll('.color-option').forEach(el => el.classList.remove('active'));
            opt.classList.add('active');
        });
    });

    document.getElementById('custom-color-input').addEventListener('input', (e) => {
        updateThemeColor(e.target.value);
    });

    const updateThemeColor = (color) => {
        state.brandingColor = color;
        localStorage.setItem('brandingColor', state.brandingColor);
        document.documentElement.style.setProperty('--primary', state.brandingColor);
    };

    document.getElementById('kiosk-toggle').addEventListener('change', (e) => {
        state.isLocked = e.target.checked;
        renderApp();
    });
};


const renderFilters = () => {
    const tags = [...new Set(state.prompts.flatMap(p => p.tags))].sort();

    // Create wrapper structure
    let html = `
        <div class="filter-wrapper">
            <button id="filter-scroll-left" class="filter-scroll-btn" aria-label="Scroll Left">‹</button>
            <div class="filter-bar" id="filter-scroll-area">
    `;

    // Favorites Toggle
    html += `
        <span class="filter-tag ${state.showFavoritesOnly ? 'active' : ''}" id="fav-filter-toggle" style="border-color: #eab308;">
            ⭐ ${getTranslation('favoritesOnly')}
        </span>
        <div style="width: 1px; height: 24px; background: var(--border); margin: 0 0.5rem; flex-shrink: 0;"></div>
    `;

    tags.forEach(tag => {
        const isActive = state.activeTags.has(tag);
        html += `<span class="filter-tag ${isActive ? 'active' : ''}" data-tag="${tag}">${tag}</span>`;
    });

    html += `
            </div>
            <button id="filter-scroll-right" class="filter-scroll-btn" aria-label="Scroll Right">›</button>
        </div>
    `;

    filterContainer.innerHTML = html;

    // Event Listeners for Filters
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

    // Scroll Logic
    const scrollArea = document.getElementById('filter-scroll-area');
    const leftBtn = document.getElementById('filter-scroll-left');
    const rightBtn = document.getElementById('filter-scroll-right');

    const updateScrollButtons = () => {
        // Show/hide/disable buttons based on scroll position could go here
        // For now preventing error if elements missing
    };

    leftBtn.addEventListener('click', () => {
        scrollArea.scrollBy({ left: -200, behavior: 'smooth' });
    });

    rightBtn.addEventListener('click', () => {
        scrollArea.scrollBy({ left: 200, behavior: 'smooth' });
    });
};

const renderGrid = () => {
    // If we have data, render it. If it's empty but initialized, show "No prompts found".
    // If it's the very first render and storage is still loading, 'state.prompts' might be empty.

    if (state.prompts.length === 0 && state.searchQuery === '') {
        // Optionally show "No prompts yet" or keep "Loading" if we know we are waiting.
        // But since we want to clear "Loading..." if it's truly empty:
        gridContainer.innerHTML = '<div style="text-align:center; padding:2rem; color:var(--text-secondary)">No prompts found. Click "New Prompt" to create one!</div>';
        return;
    }

    let html = `<div class="prompt-grid">`;
    state.filteredPrompts.forEach(p => {
        const isFav = state.favorites.has(p.filePath);
        html += `
            <div class="prompt-card" data-id="${p.filePath}">
                <div class="card-header" style="display: flex; justify-content: space-between; align-items: flex-start;">
                    <h3 style="flex: 1;">${p.title}</h3>
                    <button class="fav-btn" data-id="${p.filePath}" style="background: none; padding: 0.2rem; margin-left: auto; font-size: 1.25rem;">
                        ${isFav ? '⭐' : '☆'}
                    </button>
                    <button class="quick-copy-btn" data-id="${p.filePath}" title="Quick Copy" style="background: none; padding: 0.2rem; font-size: 1.25rem;">
                        📋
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
            if (e.target.closest('.quick-copy-btn')) {
                const p = state.prompts.find(item => item.filePath === card.dataset.id);
                if (p) {
                    navigator.clipboard.writeText(p.content);
                    showToast(getTranslation('copied'), 'success');
                }
                return;
            }
            renderDetail(card.dataset.id);
        });
    });
};

export const renderDetail = (id) => {
    if (!gridContainer) initUI();
    const p = state.prompts.find(item => item.filePath === id);
    if (!p) {
        console.error('Prompt not found', id);
        return;
    }
    const isLocal = id.startsWith('local/');

    gridContainer.innerHTML = `
        <div class="prompt-detail">
            <div class="form-actions" style="margin-bottom: 2rem; justify-content: space-between;">
                <button class="btn-secondary" id="back-btn">${getTranslation('back')}</button>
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
                <!-- Use textContent to prevent XSS if content is raw -->
                <div id="prompt-content-display" style="background: var(--bg); padding: 2rem; border-radius: var(--radius-md); white-space: pre-wrap; font-family: monospace; border: 1px solid var(--border);"></div>
            </div>
        </div>
    `;

    // Safely set content
    document.getElementById('prompt-content-display').textContent = p.content;

    document.getElementById('back-btn').addEventListener('click', renderApp);

    // Variable Replacement Logic
    const variableRegex = /{{([\w\s]+)}}/g;
    const variables = [...new Set([...p.content.matchAll(variableRegex)].map(m => m[1]))];

    let filledContent = p.content;
    const variableValues = {};

    if (variables.length > 0) {
        const varContainer = document.createElement('div');
        varContainer.className = 'variable-studio';

        let varHtml = `
            <div class="variable-header">
                <h3>✨ Smart Variables</h3>
            </div>
            <div class="variable-grid">
        `;

        variables.forEach(v => {
            varHtml += `
                <div class="variable-field">
                    <label>${v}</label>
                    <input type="text" data-var="${v}" class="var-input" placeholder="Enter ${v}...">
                </div>
            `;
        });
        varHtml += `</div>`;
        varContainer.innerHTML = varHtml;

        // Insert after form actions
        gridContainer.querySelector('.prompt-detail').insertBefore(varContainer, gridContainer.querySelector('.prompt-content-view'));

        // Listen for input changes
        varContainer.querySelectorAll('.var-input').forEach(input => {
            input.addEventListener('input', (e) => {
                variableValues[e.target.dataset.var] = e.target.value;
                // Live update preview
                let tempContent = p.content;
                variables.forEach(v => {
                    const regex = new RegExp(`{{${v}}}`, 'g');
                    const val = variableValues[v] || `{{${v}}}`; // Keep placeholder if empty
                    tempContent = tempContent.replace(regex, val);
                });
                document.getElementById('prompt-content-display').textContent = tempContent;
                filledContent = tempContent;
            });
        });
    }

    document.getElementById('copy-btn').addEventListener('click', () => {
        // Use filled content if variables exist
        // Final pass to replace unfilled variables with blanks or keep them? 
        // Let's keep them if empty, user might want them. 
        // Actually, the live update logic above handles 'filledContent' state.

        navigator.clipboard.writeText(filledContent);
        showToast(getTranslation('copied'), 'success');
    });

    if (isLocal && !state.isLocked) {
        document.getElementById('delete-btn').addEventListener('click', () => {
            if (confirm(getTranslation('confirmDelete'))) {
                deletePrompt(id);
                showToast(getTranslation('deleted'), 'success');
                renderApp();
            }
        });
        document.getElementById('edit-btn').addEventListener('click', () => renderForm(p));
    } else if (state.isLocked) {
        // Hide local controls if locked
        const editBtn = document.getElementById('edit-btn');
        const deleteBtn = document.getElementById('delete-btn');
        if (editBtn) editBtn.style.display = 'none';
        if (deleteBtn) deleteBtn.style.display = 'none';
    }
};

export const renderForm = (existing = null) => {
    if (!gridContainer) initUI();
    console.log('Rendering Form...', { existing });

    gridContainer.innerHTML = `
        <div class="prompt-form-container">
            <h2>${existing ? getTranslation('editPromptTitle') : getTranslation('newPromptTitle')}</h2>
            <form id="new-prompt-form">
                <div class="form-group">
                    <label>${getTranslation('titleLabel')}</label>
                    <input type="text" id="p-title" required>
                </div>
                <div class="form-group">
                    <label>${getTranslation('descriptionLabel')}</label>
                    <input type="text" id="p-desc" required>
                </div>
                <div class="form-group">
                    <label>${getTranslation('contentLabel')}</label>
                    <textarea id="p-content" rows="8" required></textarea>
                </div>
                <div class="form-group">
                    <label>${getTranslation('tagsLabel')}</label>
                    <input type="text" id="p-tags" placeholder="AI, Writing, Code">
                </div>
                <div class="form-actions">
                    <button type="button" class="btn-secondary" id="cancel-form">${getTranslation('cancel')}</button>
                    <button type="submit" class="btn-primary">${getTranslation('savePrompt')}</button>
                </div>
            </form>
        </div>
    `;

    // Populate fields safely
    if (existing) {
        document.getElementById('p-title').value = existing.title || '';
        document.getElementById('p-desc').value = existing.description || '';
        document.getElementById('p-content').value = existing.content || '';
        document.getElementById('p-tags').value = existing.tags.join(', ') || '';
    }

    document.getElementById('cancel-form').addEventListener('click', renderApp);

    document.getElementById('new-prompt-form').addEventListener('submit', (e) => {
        e.preventDefault();
        try {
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
        } catch (err) {
            console.error('Error saving prompt:', err);
            showToast('Error saving prompt', 'error');
        }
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
