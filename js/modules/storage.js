import { state } from './state.js';

const FILE_PATHS = [
    'public/prompt1.md',
    'public/prompt2.md',
    'private/prompt1.md',
    'private/prompt2.md'
];

export const initStorage = async () => {
    // Load local prompts
    const local = JSON.parse(localStorage.getItem('prompts')) || [];
    state.prompts = [...local];

    // Fetch static prompts
    for (const path of FILE_PATHS) {
        try {
            const res = await fetch(path);
            if (!res.ok) continue;
            const text = await res.text();
            const parsed = parseMarkdown(text, path);
            if (!state.prompts.some(p => p.filePath === parsed.filePath)) {
                state.prompts.push(parsed);
            }
        } catch (e) {
            console.error(e);
        }
    }
    updateFilters();
};

export const savePrompt = (prompt) => {
    const index = state.prompts.findIndex(p => p.filePath === prompt.filePath);
    if (index !== -1) {
        state.prompts[index] = prompt;
    } else {
        state.prompts.push(prompt);
    }

    const local = state.prompts.filter(p => p.filePath.startsWith('local/'));
    localStorage.setItem('prompts', JSON.stringify(local));
    updateFilters();
};

export const deletePrompt = (filePath) => {
    state.prompts = state.prompts.filter(p => p.filePath !== filePath);
    const local = state.prompts.filter(p => p.filePath.startsWith('local/'));
    localStorage.setItem('prompts', JSON.stringify(local));
    updateFilters();
};

export const exportPrompts = () => {
    const local = state.prompts.filter(p => p.filePath.startsWith('local/'));
    const blob = new Blob([JSON.stringify(local, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prompts-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
};

export const importPrompts = (jsonString) => {
    try {
        const imported = JSON.parse(jsonString);
        if (!Array.isArray(imported)) throw new Error('Invalid format');

        const local = JSON.parse(localStorage.getItem('prompts')) || [];
        // Merge without duplicates based on title and content
        imported.forEach(p => {
            if (!local.some(l => l.title === p.title && l.content === p.content)) {
                p.filePath = `local/${Date.now()}-${Math.random().toString(36).substr(2, 5)}.md`;
                local.push(p);
            }
        });

        localStorage.setItem('prompts', JSON.stringify(local));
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
    localStorage.setItem('favorites', JSON.stringify([...state.favorites]));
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
