import { useState } from 'react';
import { sections, siteFields, siteTextKeys, type TextKey } from '@/modules/content/config/siteTexts';

type Props = {
    valueFor: (key: TextKey) => string;
    update: (key: TextKey, value: string) => void;
    disabled: boolean;
};

export function SiteTextFields({ valueFor, update, disabled }: Props) {
    const [section, setSection] = useState<(typeof sections)[number]>(sections[0]);
    const fields = siteTextKeys.filter((key) => siteFields[key].section === section);
    const groups = new Set(fields.map((key) => siteFields[key].group));
    groups.delete(section);

    function renderField(key: TextKey) {
        const { label, limit } = siteFields[key];
        const value = valueFor(key);
        const Control = limit > 100 ? 'textarea' : 'input';

        return (
            <div key={key}>
                <label htmlFor={key}>{label}</label>

                <span id={key + '-count'}>
                    {value.length} / {limit}
                </span>

                <Control
                    id={key}
                    maxLength={limit}
                    value={value}
                    rows={limit > 2000 ? 14 : 4}
                    aria-describedby={key + '-count'}
                    aria-invalid={!value.trim()}
                    onChange={(event) => update(key, event.target.value)}
                />
            </div>
        );
    }

    return (
        <div className="site-editor">
            <div className="admin-tabs" role="group" aria-label="Välj sida">
                {sections.map((name) => (
                    <button
                        type="button"
                        key={name}
                        aria-pressed={section === name}
                        onClick={() => setSection(name)}
                    >
                        {name}
                    </button>
                ))}
            </div>

            <fieldset disabled={disabled}>
                <legend>{section}</legend>

                {section === 'Fastigheter' && (
                    <p>Uppgifter om en enskild fastighet ändrar du i annonsen under Översikt.</p>
                )}

                {fields.filter((key) => siteFields[key].group === section).map(renderField)}
            </fieldset>

            {[...groups].map((group) => (
                <details key={group} className="site-editor-group">
                    <summary>{group}</summary>

                    <fieldset disabled={disabled} aria-label={group}>
                        {fields.filter((key) => siteFields[key].group === group).map(renderField)}
                    </fieldset>
                </details>
            ))}
        </div>
    );
}
