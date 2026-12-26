import { useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { IconInfoCircle, IconX } from '@tabler/icons-react';

import { guides } from '../config/guides';

import './AdminHelp.css';

export function AdminHelp({ topic }: { topic: keyof typeof guides }) {
    const dialog = useRef<HTMLDialogElement>(null);
    const titleId = useId();
    const guide = guides[topic];

    return (
        <>
            <button
                type="button"
                className="admin-help-trigger"
                aria-label={`Öppna guiden ”${guide.title}”`}
                aria-haspopup="dialog"
                title={guide.title}
                onClick={() => dialog.current?.showModal()}
            >
                <IconInfoCircle size={23} stroke={1.8} aria-hidden="true" />
            </button>

            {createPortal(
                <dialog
                    ref={dialog}
                    aria-labelledby={titleId}
                    className="admin-help-dialog"
                    onClick={(event) => {
                        if (event.target === event.currentTarget) event.currentTarget.close();
                    }}
                    // Closing a guide must leave the underlying map or image editor open.
                    onCancel={(event) => event.stopPropagation()}
                    onClose={(event) => event.stopPropagation()}
                >
                    <div className="admin-help-content">
                        <header>
                            Snabbguide
                            <button
                                type="button"
                                aria-label="Stäng guiden"
                                onClick={() => dialog.current?.close()}
                            >
                                <IconX size={20} aria-hidden="true" />
                            </button>
                        </header>

                        <h2 id={titleId}>{guide.title}</h2>
                        <p>{guide.intro}</p>

                        <ol>
                            {guide.steps.map((step) => (
                                <li key={step}>{step}</li>
                            ))}
                        </ol>

                        {'tip' in guide && <p className="admin-help-tip">{guide.tip}</p>}
                    </div>
                </dialog>,
                document.body
            )}
        </>
    );
}
