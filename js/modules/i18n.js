import { state } from './state.js';

export const translations = {
    en: {
        appTitle: "Prompt Gallery",
        footerText: "Made by derjanniku",
        searchPlaceholder: "Search prompts...",
        addPrompt: "New Prompt",
        export: "Export JSON",
        import: "Import JSON",
        favoritesOnly: "Favorites",
        promptsTitle: "All Prompts",
        newPromptTitle: "Create New Prompt",
        editPromptTitle: "Edit Prompt",
        titleLabel: "Title",
        descriptionLabel: "Description",
        contentLabel: "Content (Markdown)",
        tagsLabel: "Tags (comma-separated)",
        savePrompt: "Save Prompt",
        cancel: "Cancel",
        back: "Back",
        copy: "Copy",
        copied: "Copied!",
        deleted: "Deleted!",
        saveSuccess: "Saved successfully!",
        confirmDelete: "Are you sure you want to delete this prompt?"
    },
    de: {
        appTitle: "Prompt Galerie",
        footerText: "Erstellt von derjanniku",
        searchPlaceholder: "Prompts suchen...",
        addPrompt: "Neuer Prompt",
        export: "Exportieren",
        import: "Importieren",
        favoritesOnly: "Favoriten",
        promptsTitle: "Alle Prompts",
        newPromptTitle: "Neuen Prompt erstellen",
        editPromptTitle: "Prompt bearbeiten",
        titleLabel: "Titel",
        descriptionLabel: "Beschreibung",
        contentLabel: "Inhalt (Markdown)",
        tagsLabel: "Tags (kommagetrennt)",
        savePrompt: "Prompt speichern",
        cancel: "Abbrechen",
        back: "Zurück",
        copy: "Kopieren",
        copied: "Kopiert!",
        deleted: "Gelöscht!",
        saveSuccess: "Erfolgreich gespeichert!",
        confirmDelete: "Möchten Sie diesen Prompt wirklich löschen?"
    }
};

export const getTranslation = (key) => {
    return translations[state.currentLang][key] || key;
};

export const toggleLang = () => {
    try {
        console.log('Toggling language...');
        state.currentLang = state.currentLang === 'en' ? 'de' : 'en';
        localStorage.setItem('lang', state.currentLang);
        console.log('Language set to:', state.currentLang);
        state.notify();
    } catch (e) {
        console.error('Error toggling language:', e);
    }
};
