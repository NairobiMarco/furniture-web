import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { api } from '@/src/services/api';
import { useStore } from '@/src/context/StoreContext';
import { Breadcrumbs } from '@/src/components/ui/Breadcrumbs';
import { SeoHead } from '@/src/components/ui/SeoHead';

const contactSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Valid email required'),
  phone: z.string().min(10, 'Enter a valid phone number'),
  topic: z.string().min(1),
  message: z.string().min(10, 'Please share a few details about your inquiry'),
});

type ContactForm = z.infer<typeof contactSchema>;

const WHATSAPP_NUMBER =
  (import.meta.env.VITE_WHATSAPP_SUPPORT_NUMBER as string | undefined) || '918041289400';

export function ContactPage() {
  const { showToast } = useStore();
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ContactForm>({
    resolver: zodResolver(contactSchema),
    defaultValues: { topic: 'Product Customization' },
  });

  const onSubmit = async (data: ContactForm) => {
    const res = await api.submitContactInquiry(data);
    setSubmittedRef((res as { referenceId?: string }).referenceId || 'RECEIVED');
    reset();
    showToast('Inquiry received', 'Our Bengaluru concierge will respond shortly.', 'success');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 pb-20">
      <SeoHead title="Contact Us" description="Visit the Aaranya Atelier showroom in Indiranagar, Bengaluru or message our design concierge." />
      <Breadcrumbs items={[{ label: 'Contact Us' }]} />

      <div className="pb-10 border-b border-[#DDD5C9]">
        <h1 className="font-serif text-4xl sm:text-6xl text-[#252525]">Contact & Showroom</h1>
        <p className="text-sm text-[#66615A] mt-3 max-w-xl">
          Schedule a private material consultation, request complimentary wood swatches, or discuss bespoke architectural dimensions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-12">
        {/* Form */}
        <div className="lg:col-span-7">
          {submittedRef ? (
            <div className="p-10 bg-[#FBF9F6] border border-[#DDD5C9] space-y-3">
              <h2 className="font-serif text-3xl text-[#252525]">Thank you for reaching out</h2>
              <p className="text-sm text-[#66615A]">
                Your inquiry reference is <span className="font-medium text-[#252525] tabular-nums">{submittedRef}</span>. A design specialist will contact you within one business day.
              </p>
              <button
                type="button"
                onClick={() => setSubmittedRef(null)}
                className="mt-4 px-6 py-2.5 border border-[#252525] text-xs font-medium cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="bg-[#FBF9F6] border border-[#DDD5C9] p-6 sm:p-8 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs text-[#66615A] mb-1.5">Full Name</label>
                  <input {...register('name')} className="w-full bg-[#F7F4EF] border border-[#D8CFC1] px-4 py-3 text-sm focus:border-[#634633] focus:outline-none" />
                  {errors.name && <p className="text-xs text-[#8E4A38] mt-1">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="block text-xs text-[#66615A] mb-1.5">Phone Number</label>
                  <input {...register('phone')} className="w-full bg-[#F7F4EF] border border-[#D8CFC1] px-4 py-3 text-sm tabular-nums focus:border-[#634633] focus:outline-none" />
                  {errors.phone && <p className="text-xs text-[#8E4A38] mt-1">{errors.phone.message}</p>}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs text-[#66615A] mb-1.5">Email Address</label>
                  <input type="email" {...register('email')} className="w-full bg-[#F7F4EF] border border-[#D8CFC1] px-4 py-3 text-sm focus:border-[#634633] focus:outline-none" />
                  {errors.email && <p className="text-xs text-[#8E4A38] mt-1">{errors.email.message}</p>}
                </div>
                <div>
                  <label className="block text-xs text-[#66615A] mb-1.5">Topic</label>
                  <select {...register('topic')} className="w-full bg-[#F7F4EF] border border-[#D8CFC1] px-4 py-3 text-sm focus:border-[#634633] focus:outline-none">
                    <option>Product Customization</option>
                    <option>Showroom Appointment</option>
                    <option>Architect / Trade Program</option>
                    <option>Order & Delivery Inquiry</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs text-[#66615A] mb-1.5">Message</label>
                <textarea rows={5} {...register('message')} className="w-full bg-[#F7F4EF] border border-[#D8CFC1] p-4 text-sm focus:border-[#634633] focus:outline-none" />
                {errors.message && <p className="text-xs text-[#8E4A38] mt-1">{errors.message.message}</p>}
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-8 py-3.5 bg-[#634633] hover:bg-[#4A3324] text-[#F7F4EF] text-xs font-medium tracking-wide cursor-pointer"
              >
                {isSubmitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>

        {/* Showroom Details & Map */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 bg-[#FBF9F6] border border-[#DDD5C9] space-y-4 text-sm">
            <h2 className="font-serif text-3xl text-[#252525]">Bengaluru Flagship</h2>
            <div className="flex gap-3 text-[#4E4840]">
              <MapPin className="w-4 h-4 text-[#634633] shrink-0 mt-1" />
              <p>14 Indiranagar 100 Feet Road, Bengaluru 560038, Karnataka, India</p>
            </div>
            <div className="flex gap-3 text-[#4E4840] tabular-nums">
              <Phone className="w-4 h-4 text-[#634633] shrink-0 mt-0.5" />
              <p>+91 80 4128 9400 (Tue–Sun, 10:30 AM – 7:30 PM)</p>
            </div>
            <div className="flex gap-3 text-[#4E4840]">
              <Mail className="w-4 h-4 text-[#634633] shrink-0 mt-0.5" />
              <p>concierge@aaranyaatelier.in</p>
            </div>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hello Aaranya Atelier, I would like to schedule a showroom consultation.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center justify-center gap-2 w-full py-3 bg-[#252525] hover:bg-[#634633] text-[#F7F4EF] text-xs font-medium transition-colors"
            >
              <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
            </a>
          </div>

          <div className="aspect-[4/3] bg-[#EAE3D8] border border-[#DDD5C9] overflow-hidden">
            <iframe
              title="Aaranya Atelier Showroom Location"
              src="https://maps.google.com/maps?q=Indiranagar%20100%20Feet%20Road%20Bengaluru&t=&z=14&ie=UTF8&iwloc=&output=embed"
              className="w-full h-full border-0 grayscale contrast-[0.92]"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
