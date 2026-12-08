import type { Component } from 'svelte';
import type { AnyForm, FormValues } from './FormBase.svelte';

export type FlowScreen<Values extends object = any> = {
    component: Component<{ values: Values; mode: FlowMode }>;
};

export const createFlowScreen = <Values extends object>(
    component: Component<{ values: Values; mode: FlowMode }>
): FlowScreen<Values> => ({
    component,
});

export type FlowMode = 'create' | 'edit';

export type FlowFormProps<F extends AnyForm> = {
    values: FormValues<F>;
    mode: FlowMode;
};

export * from './FormBase.svelte';
export type { AnyForm, FormValues } from './FormBase.svelte';
export { default as Base } from './FlowForm.svelte';
export { default as Link } from './FlowLink.svelte';
