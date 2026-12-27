'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { Card, CardHeader, SaveBar, SelectField, TextField } from '@/components/ui';
import { useLang, useServerText, useText } from '@/i18n/LanguageProvider';
import { toApiError } from '@/lib/api';
import { formatDate } from '@/lib/format';
import type { Department, Profile } from '@/lib/types';
import { checkName } from '@/lib/validation';
import { updateProfile } from '../mutations';
import { PhotoField } from './PhotoField';

const toForm = (profile: Profile) => ({
    name: profile.full_name,
    department: String(profile.department?.id ?? ''),
    phone: profile.phone ?? '',
});

export function ProfileForm({ profile, departments }: { profile: Profile; departments: Department[] }) {
    const router = useRouter();
    const lang = useLang();
    const { settings, validation, auth } = useText();
    const text = settings.profile;
    const serverText = useServerText();
    const [saved, setSaved] = useState(() => toForm(profile));
    const [form, setForm] = useState(saved);
    const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
    const [saving, setSaving] = useState(false);

    async function submit(event: FormEvent) {
        event.preventDefault();
        const problem = checkName(form.name);
        setErrors({ name: problem && validation[problem] });
        if (problem) return;
        setSaving(true);
        try {
            const result = toForm(
                await updateProfile({ full_name: form.name, department_id: form.department ? Number(form.department) : null, phone: form.phone }),
            );
            setSaved(result);
            setForm(result);
            toast.success(text.saved);
            // The name is also in the account menu
            router.refresh();
        } catch (failure) {
            const error = toApiError(failure);
            const [inName, inPhone] = [error.of('full_name'), error.of('phone')];
            if (inName || inPhone) setErrors({ name: inName && serverText(inName), phone: inPhone && serverText(inPhone) });
            else toast.error(serverText(error.message));
        }
        setSaving(false);
    }

    return (
        <form noValidate onSubmit={submit}>
            <Card>
                <CardHeader title={text.title} sub={text.subtitle} />
                <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5">
                    <div className="sm:col-span-2">
                        <PhotoField name={saved.name} photo={profile.photo_url} />
                    </div>
                    <TextField
                        id="name"
                        label={auth.register.name}
                        autoComplete="name"
                        maxLength={100}
                        value={form.name}
                        error={errors.name}
                        onChange={(event) => setForm({ ...form, name: event.target.value })}
                    />
                    <SelectField
                        id="department"
                        label={text.department}
                        value={form.department}
                        onChange={(event) => setForm({ ...form, department: event.target.value })}
                    >
                        <option value="">{text.noDepartment}</option>
                        {departments.map((department) => (
                            <option key={department.id} value={department.id}>
                                {serverText(department.name)}
                            </option>
                        ))}
                    </SelectField>
                    <TextField
                        id="phone"
                        label={text.phone}
                        type="tel"
                        autoComplete="tel"
                        placeholder="01712-345678"
                        value={form.phone}
                        error={errors.phone}
                        onChange={(event) => setForm({ ...form, phone: event.target.value })}
                    />
                    <TextField id="email" label={auth.email} value={profile.email} disabled hint={text.emailFixed} />
                    <p className="m-0 text-[14px] text-os-muted sm:col-span-2">{text.joined(formatDate(lang, profile.joined_at))}</p>
                </div>
            </Card>
            <SaveBar
                dirty={JSON.stringify(form) !== JSON.stringify(saved)}
                saving={saving}
                onDiscard={() => {
                    setForm(saved);
                    setErrors({});
                }}
            />
        </form>
    );
}
