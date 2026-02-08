export const state = {
    // State
    prompts: [],
    filteredPrompts: [],
    searchQuery: '',
    activeTags: new Set(),
    favorites: new Set(),
    currentLang: localStorage.getItem('lang') || 'en',
    currentTheme: localStorage.getItem('theme') || 'light',
    showFavoritesOnly: false,

    // New Advanced Features State
    currentProfile: localStorage.getItem('currentProfile') || 'personal', // personal, work, family
    isLocked: false, // Kiosk mode
    brandingColor: localStorage.getItem('brandingColor') || '#6366f1', // Default Indigo

    // Listeners for state changes (simple reactivity)
    listeners: [],

    subscribe(listener) {
        this.listeners.push(listener);
    },

    notify() {
        this.listeners.forEach(listener => {
            try {
                listener(this);
            } catch (e) {
                console.error('Error in state listener:', e);
            }
        });
    }
};
