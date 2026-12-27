'use client';

import { useEffect, useState } from 'react';
import { FormDialog, SelectField, Switch, TextareaField, TextField } from '@/components/ui';
import { useServerText, useText } from '@/i18n/LanguageProvider';
import { toApiError } from '@/lib/api';
import type { Resource } from '@/lib/types';
import { checkLink } from '@/lib/validation';
import { createResource, updateResource } from '../mutations';
import type { Category } from '../types';

const EMPTY = { title: '', source_name: '', url: '', description: '', category_id: '', is_featured: false, is_free: true };
type TextName = 'title' | 'source_name' | 'url' | 'description' | 'category_id';

const toForm = ({ category, ...resource }: Resource) => ({
    ...resource,
    source_name: resource.source_name ?? '',
    description: resource.description ?? '',
    category_id: String(category.id),
});

/** Adds a resource, or changes one when it gets a resource */
export function ResourceDialog({
    open,
    resource,
    categories,
    onClose,
    onSaved,
}: {
    open: boolean;
    resource: Resource | null;
    categories: Category[];
    onClose: () => void;
    onSaved: (resource: Resource, isNew: boolean) => void;
}) {
    const { resources, table, validation } = useText();
    const text = resources.manage;
    const serverText = useServerText();
    const [form, setForm] = useState(EMPTY);
    const [errors, setErrors] = useState<Partial<Record<TextName, string>>>({});
    const [problem, setProblem] = useState<string>();
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        if (!open) return;
        setForm(resource ? toForm(resource) : EMPTY);
        setErrors({});
        setProblem(undefined);
    }, [open, resource]);

    const field = (name: TextName) => ({
        id: `resource-${name}`,
        value: form[name],
        error: errors[name],
        onChange: (event: { target: { value: string } }) => setForm({ ...form, [name]: event.target.value }),
    });

    async function submit() {
        const badLink = checkLink(form.url);
        const found = {
            title: form.title.trim() ? undefined : text.titleRequired,
            source_name: form.source_name.trim() ? undefined : text.sourceRequired,
            url: badLink && validation[badLink],
            category_id: form.category_id ? undefined : text.categoryRequired,
        };
        setErrors(found);
        setProblem(undefined);
        if (Object.values(found).some(Boolean)) return;
        const { title, source_name, url, description, is_featured, is_free } = form;
        const input = { title, source_name, url, description, is_featured, is_free, category_id: Number(form.category_id) };
        setBusy(true);
        try {
            onSaved(resource ? await updateResource(resource.id, input) : await createResource(input), !resource);
        } catch (failure) {
            const error = toApiError(failure);
            const names = (['title', 'source_name', 'url', 'description', 'category_id'] as const).filter((name) => error.of(name));
            if (names.length) setErrors(Object.fromEntries(names.map((name) => [name, serverText(error.of(name)!)])));
            else setProblem(serverText(error.message));
        }
        setBusy(false);
    }

    return (
        <FormDialog
            open={open}
            onClose={onClose}
            title={resource ? text.editTitle : text.addTitle}
            description={text.formHint}
            busy={busy}
            error={problem}
            submitLabel={resource ? table.saveChanges : text.add}
            onSubmit={() => void submit()}
        >
            <TextField {...field('title')} label={text.name} data-autofocus maxLength={200} placeholder="Python for Beginners" />
            <TextField {...field('source_name')} label={text.source} maxLength={100} placeholder="python.org" />
            <TextField {...field('url')} label={text.link} type="url" maxLength={1000} placeholder="https://" />
            <SelectField {...field('category_id')} label={resources.category}>
                <option value="">{text.chooseCategory}</option>
                {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                        {serverText(category.name)}
                    </option>
                ))}
            </SelectField>
            <TextareaField {...field('description')} label={text.description} rows={2} maxLength={5000} hint={text.descriptionHint} />
            <div className="divide-y divide-os-border-soft border-y border-os-border-soft">
                <Switch
                    label={resources.featured}
                    hint={text.featuredHint}
                    checked={form.is_featured}
                    onChange={(is_featured) => setForm({ ...form, is_featured })}
                />
                <Switch label={resources.free} hint={text.freeHint} checked={form.is_free} onChange={(is_free) => setForm({ ...form, is_free })} />
            </div>
        </FormDialog>
    );
}
