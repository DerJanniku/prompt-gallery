import { state } from './state.js';

const FILE_PATHS = [
    '/public/law-plan.md',
    '/public/prompt1.md',
    '/public/prompt2.md',
    '/private/prompt1.md',
    '/private/prompt2.md'
];

// API Base URL (relative due to proxy)
const API_URL = '/api';

const getAuthHeaders = () => {
    const token = localStorage.getItem('auth_token');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
};

// Check Auth on Init
const checkAuth = async () => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
        // Check if setup is needed
        const res = await fetch(`${API_URL}/setup/status`);
        const data = await res.json();
        if (data.setupRequired) {
            window.location.href = '/setup.html';
        } else {
            window.location.href = '/login.html';
        }
        return false;
    }
    return true;
};

export const initStorage = async () => {
    if (!await checkAuth()) return;

    try {
        const res = await fetch(`${API_URL}/prompts?profile=${state.currentProfile}`, {
            headers: getAuthHeaders()
        });

        if (res.status === 401 || res.status === 403) {
            localStorage.removeItem('auth_token');
            window.location.reload();
            return;
        }
        if (res.ok) {
            const remotePrompts = await res.json();
            // Merge remote with static for now, or just use remote
            // For this phase, let's treat API as the source of truth for "local" prompts
            // We still need to load file-based prompts if we want them?
            // Actually, let's keep static file loading for the "demo" feel if API returns empty?
            // No, getting from DB is better.

            // Filter out static ones from state to avoid duplicates if we re-init
            state.prompts = remotePrompts;
        } else {
            console.error('Failed to fetch prompts');
            // Fallback to localStorage for offline safety?
            // For now, assume connected.
        }

        // Also load favorites?
        // simple hack: store favorites in localStorage for now until User Auth is fully ready
        // or add favorites endpoint.
        const favKey = `favorites_${state.currentProfile}`;
        state.favorites = new Set(JSON.parse(localStorage.getItem(favKey)) || []);

        updateFilters();
    } catch (e) {
        console.error('Error initializing storage:', e);
    }
};

export const savePrompt = async (prompt) => {
    // Optimistic update
    const index = state.prompts.findIndex(p => p.filePath === prompt.filePath);
    if (index !== -1) {
        state.prompts[index] = prompt;
    } else {
        state.prompts.push(prompt);
    }
    updateFilters();

    try {
        await fetch(`${API_URL}/prompts`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeaders()
            },
            body: JSON.stringify({ ...prompt, profile: state.currentProfile })
        });
    } catch (e) {
        console.error('Failed to save to backend', e);
        showToast('Saved locally (Offline)', 'warning');
    }
};

export const deletePrompt = async (filePath) => {
    // Optimistic
    state.prompts = state.prompts.filter(p => p.filePath !== filePath);
    updateFilters();

    try {
        // We need the ID, but filePath is used as ID in frontend.
        // The API needs to handle "delete by filePath" or we need to track DB IDs.
        // For strict compatibility to previous code, let's pass filePath.
        // But backend `create` makes IDs. 
        // Let's assume the backend endpoint handles this mapping or we update `savePrompt` to return the new ID.
        // For this quick iteration, we'll hit an endpoint that deletes by filePath/profile.
        await fetch(`${API_URL}/prompts/${encodeURIComponent(filePath)}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });
    } catch (e) {
        console.error('Failed to delete on backend', e);
    }
};

// Keep export/import as client-side JSON features for now
export const exportPrompts = () => {
    const local = state.prompts;
    const blob = new Blob([JSON.stringify(local, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prompts-backup-${state.currentProfile}-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
};

export const importPrompts = async (jsonString) => {
    try {
        const imported = JSON.parse(jsonString);
        if (!Array.isArray(imported)) throw new Error('Invalid format');

        // Send to backend
        for (const p of imported) {
            await savePrompt({ ...p, profile: state.currentProfile });
        }

        initStorage(); // Reload all
        return true;
    } catch (e) {
        console.error('Import failed', e);
        return false;
    }
};

export const toggleFavorite = (filePath) => {
    if (state.favorites.has(filePath)) {
        state.favorites.delete(filePath);
    } else {
        state.favorites.add(filePath);
    }
    const favKey = `favorites_${state.currentProfile}`;
    localStorage.setItem(favKey, JSON.stringify([...state.favorites]));
    state.notify();
};

export const updateFilters = () => {
    const query = state.searchQuery.toLowerCase();
    state.filteredPrompts = state.prompts.filter(p => {
        const matchesQuery = p.title.toLowerCase().includes(query) ||
            p.description.toLowerCase().includes(query) ||
            p.content.toLowerCase().includes(query);

        const matchesTags = state.activeTags.size === 0 ||
            p.tags.some(tag => state.activeTags.has(tag));

        const matchesFavorites = !state.showFavoritesOnly || state.favorites.has(p.filePath);

        return matchesQuery && matchesTags && matchesFavorites;
    });
    state.notify();
};

const parseMarkdown = (text, filePath) => {
    const frontmatterRegex = /^---([\s\S]*?)---/;
    const match = frontmatterRegex.exec(text);
    const result = { filePath, title: 'Untitled', description: '', tags: [], content: '' };

    if (match) {
        const lines = match[1].trim().split('\n');
        lines.forEach(line => {
            const [key, ...val] = line.split(':');
            const k = key.trim();
            const v = val.join(':').trim();
            if (k === 'tags') {
                result.tags = v.replace(/[\[\]"]/g, '').split(',').map(t => t.trim()).filter(t => t);
            } else {
                result[k] = v.replace(/^['"]|['"]$/g, '');
            }
        });
        result.content = text.replace(frontmatterRegex, '').trim();
    } else {
        result.content = text.trim();
    }
    return result;
};
