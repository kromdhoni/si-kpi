import { Phone } from 'lucide-react';
import { Modal } from './ui/Modal';

const contacts = [
  { name: 'Pak Siamin', role: 'Guru Agama', phone: '0815 5336 3060' },
  { name: 'Bu Diyah', role: 'Guru Agama', phone: '0857 3323 0609' },
  { name: 'Pak Kholikun', role: 'Guru Agama', phone: '0888 3607 850' },
];

type ContactDialogProps = {
  open: boolean;
  onClose: () => void;
};

export function ContactDialog({ open, onClose }: ContactDialogProps) {
  return (
    <Modal open={open} onClose={onClose} labelledBy="contact-popup-title" maxWidth="max-w-md">
      <div className="p-5 sm:p-6">
        <div className="pr-12">
          <p className="eyebrow">Kontak</p>
          <h2 id="contact-popup-title" className="mt-1.5 text-xl font-extrabold text-primary sm:text-2xl">
            Guru Agama SMK YPM 14
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Hubungi guru agama untuk bantuan akun, verifikasi, atau pembinaan ibadah siswa.
          </p>
        </div>

        <div className="mt-5 space-y-3">
          {contacts.map(({ name, role, phone }) => (
            <div key={name} className="card p-4">
              <p className="text-sm font-bold text-primary">{name}</p>
              <p className="mt-0.5 text-[13px] text-muted">{role}</p>
              <a
                href={`tel:${phone.replace(/\s/g, '')}`}
                className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-gold transition hover:text-gold-bright"
              >
                <Phone aria-hidden="true" className="h-4 w-4" />
                {phone}
              </a>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
}
