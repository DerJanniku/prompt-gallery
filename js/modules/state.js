export const state = {
    prompts: [],
    filteredPrompts: [],
    currentLang: localStorage.getItem('lang') || 'en',
    currentTheme: localStorage.getItem('theme') || 'light',
    searchQuery: '',
    activeTags: new Set(),
    favorites: new Set(JSON.parse(localStorage.getItem('favorites')) || []),
    showFavoritesOnly: false,

    // Listeners for state changes (simple reactivity)
    listeners: [],
    subscribe(callback) {
        this.listeners.push(callback);
    },
    notify() {
        this.listeners.forEach(callback => callback(this));
    }
};
