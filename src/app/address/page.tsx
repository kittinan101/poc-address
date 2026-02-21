import type { Metadata } from 'next';
import AddressForm from '@/components/AddressForm';

export const metadata: Metadata = {
  title: 'Thai Address Form - POC Address',
  description:
    'Thai address form with autocomplete for province, district, and sub-district',
};

export default function AddressPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black font-sans px-4">
      <main className="w-full max-w-3xl py-16">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 mb-2">
            Thai Address Form
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400">
            Fill in your address details with autocomplete assistance
          </p>
        </div>

        {/* Form Container */}
        <div className="bg-white dark:bg-black rounded-2xl p-8 shadow-lg border border-zinc-200 dark:border-zinc-800">
          <AddressForm />
        </div>
      </main>
    </div>
  );
}
