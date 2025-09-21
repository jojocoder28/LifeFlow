import { PreferencesForm } from '@/components/settings/preferences-form';

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-headline text-3xl font-bold tracking-tight">
          Settings
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Customize your LifeFlow experience. Your preferences help the AI
          assistant tailor its suggestions to your needs.
        </p>
      </div>

      <PreferencesForm />
    </div>
  );
}
