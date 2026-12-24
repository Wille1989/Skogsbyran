import type { ReactNode } from 'react';

export function ContactButton({ className, children }: { className: string; children: ReactNode }) {
    function openPanel() {
        const panel = document.getElementById('contact-panel');

        if (panel instanceof HTMLDialogElement) panel.showModal();
    }

    return (
        <button
            type="button"
            className={className}
            aria-controls="contact-panel"
            aria-haspopup="dialog"
            onClick={openPanel}
        >
            {children}
        </button>
    );
}
