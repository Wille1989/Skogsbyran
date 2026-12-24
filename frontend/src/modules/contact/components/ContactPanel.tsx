import { ContactForm } from './ContactForm';

import './ContactPanel.css';

export function ContactPanel() {
    return (
        <dialog id="contact-panel" className="contact-panel" aria-labelledby="contact-panel-title">
            <div className="contact-panel-heading">
                <h2 id="contact-panel-title">Kontakta mig</h2>

                <form method="dialog">
                    <button className="contact-close" autoFocus>
                        Stäng <span aria-hidden="true">×</span>
                    </button>
                </form>
            </div>

            <ContactForm />

            <section className="contact-details" aria-labelledby="contact-details-title">
                <h3 id="contact-details-title">Du kan också kontakta mig direkt</h3>

                <address>
                    Tranhult 11
                    <br />
                    562 91 Månsarp
                    <a href="tel:+46761354649">0761-35 46 49</a>
                    <a href="mailto:skogsbyran.jonkoping@telia.com">skogsbyran.jonkoping@telia.com</a>
                    <a href="mailto:magnustrana@gmail.com">magnustrana@gmail.com</a>
                </address>
            </section>
        </dialog>
    );
}
