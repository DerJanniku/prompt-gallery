import { state } from './state.js';

export const initTheme = () => {
    applyTheme(state.currentTheme);
};

export const toggleTheme = () => {
    state.currentTheme = state.currentTheme === 'light' ? 'dark' : 'light';
    localStorage.setItem('theme', state.currentTheme);
    applyTheme(state.currentTheme);
    state.notify();
};

const applyTheme = (theme) => {
    const html = document.documentElement;
    const themeBtn = document.getElementById('theme-toggle');

    if (theme === 'dark') {
        html.classList.replace('light-mode', 'dark-mode');
        themeBtn.textContent = '☀️';
    } else {
        html.classList.replace('dark-mode', 'light-mode');
        themeBtn.textContent = '🌙';
    }
};
