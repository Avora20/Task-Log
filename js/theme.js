// Light/dark theme preference for the local preview.
function toggleTheme(){let dark=document.documentElement.dataset.theme!=='dark';document.documentElement.dataset.theme=dark?'dark':'light';localStorage.setItem('tasklog-theme',dark?'dark':'light');$('#themeBtn').textContent=dark?'☀':'☾';if(page==='settings')settingsPage()}
