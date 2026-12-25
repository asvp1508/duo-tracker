/* Every form in the app: <form data-form="name"> runs FORMS.name with its fields. Looking at your duo's pages (peek) saves nothing. */
document.addEventListener("submit",e=>{const fm=e.target.closest("[data-form]");if(!fm)return;e.preventDefault();if(peek&&fm.closest("main"))return;FORMS[fm.dataset.form](Object.fromEntries(new FormData(fm)))});
