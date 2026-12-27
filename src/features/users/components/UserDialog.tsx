'use client';

import { useEffect, useState } from 'react';
import { ChoiceGroup, FormDialog, SelectField, TextField } from '@/components/ui';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import { toApiError } from '@/lib/api';
import type { Department, Role, User } from '@/lib/types';
import { checkEmail, checkName } from '@/lib/validation';
import { createUser, updateUser } from '../mutations';

const EMPTY = { name: '', email: '', department: '', role: 'student' as Role };

const toForm = (user: User) => ({
    name: user.full_name,
    email: user.email,
    department: String(user.department?.id ?? ''),
    role: user.role,
});

/** Adds a user, or changes one when it gets a user */
export function UserDialog({
    open,
    user,
    departments,
    onClose,
    onSaved,
}: {
    open: boolean;
    user: User | null;
    departments: Department[];
    onClose: () => void;
    onSaved: (user: User, isNew: boolean) => void;
}) {
    const { users: text, table, settings, auth } = useText();
    const serverText = useServerText();
    const [form, setForm] = useState(EMPTY);
    const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
    const [problem, setProblem] = useState<string>();
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        if (!open) return;
        setForm(user ? toForm(user) : EMPTY);
        setErrors({});
        setProblem(undefined);
    }, [open, user]);

    async function submit() {
        const found = {
            name: checkName(form.name) && text.nameRequired,
            email: user ? undefined : checkEmail(form.email) && text.emailWrong,
        };
        setErrors(found);
        setProblem(undefined);
        if (found.name || found.email) return;
        const input = { full_name: form.name, role: form.role, department_id: form.department ? Number(form.department) : null };
        setBusy(true);
        try {
            onSaved(user ? await updateUser(user.id, input) : await createUser({ ...input, email: form.email }), !user);
        } catch (failure) {
            const error = toApiError(failure);
            const inName = error.of('full_name');
            // A 409 for a new user means that the email is taken
            const inEmail = error.of('email') ?? (!user && error.status === 409 ? error.message : undefined);
            if (inName || inEmail) setErrors({ name: inName && serverText(inName), email: inEmail && serverText(inEmail) });
            else setProblem(serverText(error.message));
        }
        setBusy(false);
    }

    return (
        <FormDialog
            open={open}
            onClose={onClose}
            title={user ? text.editTitle : text.addTitle}
            description={user ? text.editHint : text.addHint}
            busy={busy}
            error={problem}
            submitLabel={user ? table.saveChanges : text.add}
            onSubmit={() => void submit()}
        >
            <TextField
                id="user-name"
                label={auth.register.name}
                data-autofocus
                maxLength={100}
                value={form.name}
                error={errors.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
            />
            <TextField
                id="user-email"
                label={auth.email}
                type="email"
                placeholder="name@seu.edu.bd"
                value={form.email}
                disabled={Boolean(user)}
                hint={user ? settings.profile.emailFixed : undefined}
                error={errors.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
            />
            <SelectField
                id="user-department"
                label={settings.profile.department}
                value={form.department}
                onChange={(event) => setForm({ ...form, department: event.target.value })}
            >
                <option value="">{settings.profile.noDepartment}</option>
                {departments.map((department) => (
                    <option key={department.id} value={department.id}>
                        {serverText(department.name)}
                    </option>
                ))}
            </SelectField>
            <ChoiceGroup
                legend={text.role}
                name="user-role"
                options={[
                    ['student', text.roles.student],
                    ['admin', text.roles.admin],
                ]}
                value={form.role}
                onChange={(role) => setForm({ ...form, role })}
            />
        </FormDialog>
    );
}
