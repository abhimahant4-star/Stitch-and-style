import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/PageHeader";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { ChangePasswordForm } from "@/components/admin/ChangePasswordForm";
import { getSettings } from "@/services/settings.service";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import { Alert } from "@/components/ui/Feedback";

export const metadata: Metadata = { title: "Website Settings" };

export default async function SettingsPage() {
  const settings = await getSettings();
  return (
    <>
      <PageHeader title="Website settings" description="Manage branding, contact details and all homepage and about-page content." />
      {!isCloudinaryConfigured() && (
        <Alert tone="info" className="mb-6">
          Image uploads are disabled until Cloudinary keys are added to <code>.env.local</code>. You can still paste image URLs.
        </Alert>
      )}
      <SettingsForm settings={settings} />
      <div className="mt-10">
        <ChangePasswordForm />
      </div>
    </>
  );
}
