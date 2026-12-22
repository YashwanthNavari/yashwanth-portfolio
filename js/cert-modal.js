/**
 * Reusable Certificate & Document Preview Modal
 * Supports high-resolution images (WEBP/PNG/JPG) with zoom controls
 * and PDF documents with responsive embedded preview + download.
 */
(function () {
    let currentZoom = 1;
    let lastFocusedEl = null;

    function ensureModalExists() {
        let modal = document.getElementById('cert-preview-modal');
        if (modal) return modal;

        const modalHTML = `
        <div id="cert-preview-modal" role="dialog" aria-modal="true" aria-labelledby="cert-modal-title"
            class="fixed inset-0 z-[9999] bg-slate-950/85 backdrop-blur-md hidden items-center justify-center p-3 sm:p-6 transition-opacity duration-200">
            <div class="relative w-full max-w-5xl max-h-[92vh] bg-slate-900 border border-slate-700/80 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col">
                <!-- Modal Header -->
                <div class="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-slate-800 bg-slate-950/80 shrink-0">
                    <div class="flex items-center gap-2.5 min-w-0">
                        <span class="material-symbols-outlined text-blue-400 text-xl shrink-0">workspace_premium</span>
                        <div class="min-w-0">
                            <h3 id="cert-modal-title" class="text-sm sm:text-base font-bold text-white font-display truncate">Certificate Preview</h3>
                            <p id="cert-modal-subtitle" class="text-[11px] text-slate-400 truncate hidden sm:block"></p>
                        </div>
                    </div>

                    <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
                        <!-- Image Zoom Controls -->
                        <div id="cert-zoom-controls" class="hidden items-center gap-1 bg-slate-800/90 border border-slate-700 rounded-lg p-0.5">
                            <button type="button" id="cert-zoom-out" class="size-7 rounded-md hover:bg-slate-700 text-slate-200 flex items-center justify-center transition-colors" aria-label="Zoom out" title="Zoom out">
                                <span class="material-symbols-outlined text-base">remove</span>
                            </button>
                            <span id="cert-zoom-label" class="px-1.5 text-[11px] font-mono font-bold text-slate-300 min-w-[42px] text-center">100%</span>
                            <button type="button" id="cert-zoom-in" class="size-7 rounded-md hover:bg-slate-700 text-slate-200 flex items-center justify-center transition-colors" aria-label="Zoom in" title="Zoom in">
                                <span class="material-symbols-outlined text-base">add</span>
                            </button>
                            <button type="button" id="cert-zoom-reset" class="px-2 h-7 rounded-md hover:bg-slate-700 text-[11px] font-semibold text-slate-300 transition-colors hidden sm:inline-flex items-center" aria-label="Reset zoom" title="Reset zoom">
                                Reset
                            </button>
                        </div>

                        <a id="cert-modal-download" href="#" download class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors" aria-label="Download certificate">
                            <span class="material-symbols-outlined text-sm">download</span>
                            <span class="hidden sm:inline">Download</span>
                        </a>

                        <a id="cert-modal-open" href="#" target="_blank" rel="noopener noreferrer" class="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors border border-slate-700" aria-label="Open certificate in new tab">
                            <span class="material-symbols-outlined text-sm">open_in_new</span>
                            <span>Open</span>
                        </a>

                        <button type="button" id="cert-modal-close" class="size-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors" aria-label="Close certificate preview" title="Close (Esc)">
                            <span class="material-symbols-outlined text-lg">close</span>
                        </button>
                    </div>
                </div>

                <!-- Modal Body -->
                <div id="cert-modal-body" class="relative flex-1 overflow-auto p-3 sm:p-6 flex items-center justify-center bg-slate-950/60 min-h-[60vh]">
                    <img id="cert-modal-img" src="" alt="" class="hidden max-h-[75vh] w-auto max-w-full object-contain rounded-xl shadow-2xl border border-slate-800 transition-transform duration-200 origin-center" />
                    <iframe id="cert-modal-pdf" src="" title="Certificate PDF Preview" class="hidden w-full h-[75vh] rounded-xl border border-slate-800 bg-white"></iframe>
                </div>
            </div>
        </div>`;

        document.body.insertAdjacentHTML('beforeend', modalHTML);
        modal = document.getElementById('cert-preview-modal');

        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeCertificateModal();
        });

        document.getElementById('cert-modal-close').addEventListener('click', closeCertificateModal);
        document.getElementById('cert-zoom-in').addEventListener('click', () => setZoom(currentZoom + 0.25));
        document.getElementById('cert-zoom-out').addEventListener('click', () => setZoom(currentZoom - 0.25));
        document.getElementById('cert-zoom-reset').addEventListener('click', () => setZoom(1));

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
                closeCertificateModal();
            }
        });

        return modal;
    }

    function setZoom(nextZoom) {
        currentZoom = Math.min(2.5, Math.max(0.75, nextZoom));
        const img = document.getElementById('cert-modal-img');
        const label = document.getElementById('cert-zoom-label');
        if (img) {
            img.style.transform = `scale(${currentZoom})`;
        }
        if (label) {
            label.textContent = `${Math.round(currentZoom * 100)}%`;
        }
    }

    window.openCertificateModal = function (opts) {
        const modal = ensureModalExists();
        const titleEl = document.getElementById('cert-modal-title');
        const subtitleEl = document.getElementById('cert-modal-subtitle');
        const imgEl = document.getElementById('cert-modal-img');
        const pdfEl = document.getElementById('cert-modal-pdf');
        const zoomControls = document.getElementById('cert-zoom-controls');
        const downloadEl = document.getElementById('cert-modal-download');
        const openEl = document.getElementById('cert-modal-open');
        const closeBtn = document.getElementById('cert-modal-close');

        const src = typeof opts === 'string' ? opts : opts.src;
        const title = (typeof opts === 'object' && opts.title) ? opts.title : 'Certificate Preview';
        const subtitle = (typeof opts === 'object' && opts.subtitle) ? opts.subtitle : '';
        const isPdf = (typeof opts === 'object' && opts.type === 'pdf') || /\.pdf(\?|$)/i.test(src);

        lastFocusedEl = document.activeElement;
        currentZoom = 1;

        titleEl.textContent = title;
        if (subtitle) {
            subtitleEl.textContent = subtitle;
            subtitleEl.classList.remove('hidden');
        } else {
            subtitleEl.textContent = '';
            subtitleEl.classList.add('hidden');
        }

        downloadEl.href = src;
        if (typeof opts === 'object' && opts.downloadName) {
            downloadEl.setAttribute('download', opts.downloadName);
        } else {
            downloadEl.setAttribute('download', '');
        }
        openEl.href = src;

        if (isPdf) {
            imgEl.classList.add('hidden');
            imgEl.src = '';
            zoomControls.classList.add('hidden');
            zoomControls.classList.remove('flex');
            pdfEl.classList.remove('hidden');
            pdfEl.src = src + '#view=FitH';
        } else {
            pdfEl.classList.add('hidden');
            pdfEl.src = '';
            imgEl.classList.remove('hidden');
            imgEl.src = src;
            imgEl.alt = title;
            setZoom(1);
            zoomControls.classList.remove('hidden');
            zoomControls.classList.add('flex');
        }

        modal.classList.remove('hidden');
        modal.classList.add('flex');
        document.body.style.overflow = 'hidden';
        if (closeBtn) closeBtn.focus();
    };

    window.closeCertificateModal = function () {
        const modal = document.getElementById('cert-preview-modal');
        if (!modal) return;
        const pdfEl = document.getElementById('cert-modal-pdf');
        if (pdfEl) pdfEl.src = '';
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        document.body.style.overflow = '';
        if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
            lastFocusedEl.focus();
        }
    };

    // Backwards compatibility for existing onclick="openDocPreview(...)"
    window.openDocPreview = function (src, title) {
        window.openCertificateModal({ src, title });
    };
})();
