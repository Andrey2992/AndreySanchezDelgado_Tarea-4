// Workspace controls work without changing the server-rendered Sync flow.
document.querySelector('.mobile-menu')?.addEventListener('click', function () {
    const open = this.getAttribute('aria-expanded') !== 'true';
    this.setAttribute('aria-expanded', String(open));
    this.setAttribute('aria-label', open ? 'Cerrar navegación' : 'Abrir navegación');
    document.getElementById('sidebar-content').classList.toggle('is-open', open);
});
document.getElementById('copy-output')?.addEventListener('click', async function () {
    const status = document.getElementById('copy-status');
    const text = Array.from(document.querySelectorAll('#sync-output code'), line => line.textContent).join('\n');
    try {
        await navigator.clipboard.writeText(text);
        this.querySelector('span').textContent = 'Copiado';
        status.textContent = 'Resultado copiado al portapapeles.';
    } catch {
        status.textContent = 'No se pudo copiar. Selecciona el texto de la consola para copiarlo.';
    }
});
document.getElementById('sync-form')?.addEventListener('submit', function () {
    const button = this.querySelector('button[type="submit"]');
    button.disabled = true;
    button.querySelector('span').textContent = 'Ejecutando…';
    this.setAttribute('aria-busy', 'true');
});
window.addEventListener('pageshow', () => {
    const form = document.getElementById('sync-form');
    if (!form) return;
    form.removeAttribute('aria-busy');
    const button = form.querySelector('button[type="submit"]');
    button.disabled = false;
    button.querySelector('span').textContent = 'Ejecutar ejemplo';
});
