import type z from 'zod';

export type FormErrors = Record<string, string[]>;

export const issuesToErrors = (issues: z.core.$ZodIssue[]): FormErrors => {
    const errors: FormErrors = {};

    for (const issue of issues) {
        const key = issue.path.map(String).join('.') || '_form';

        (errors[key] ??= []).push(issue.message);
    }

    return errors;
};
