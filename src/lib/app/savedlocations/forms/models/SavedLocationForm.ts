import z from 'zod';
import { FlowForm } from '#lib';
import SavedLocationFormScreen from '../SavedLocationFormScreen.svelte';
import { MapSelectPositionForm } from '#lib/app/map/forms/models/MapSelectPositionForm.ts';
import type { SavedLocationRequest } from '#lib/api/generated/types.gen.ts';

export const savedLocationFormSchema = z.object({
    name: z.string().trim().min(1, 'Enter a name'),
    description: z.string().trim(),
    color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Choose a valid color'),
    isHome: z.boolean(),
    lat: z
        .number({ error: 'Latitude is required' })
        .min(-90, 'Latitude must be at least -90')
        .max(90, 'Latitude must be at most 90'),
    long: z
        .number({ error: 'Longitude is required' })
        .min(-180, 'Longitude must be at least -180')
        .max(180, 'Longitude must be at most 180'),
});

type SavedLocationValues = z.infer<typeof savedLocationFormSchema>;

export class SavedLocationForm extends FlowForm.FormBase<
    typeof savedLocationFormSchema,
    [MapSelectPositionForm]
> {
    protected defaults(): SavedLocationValues {
        return {
            name: '',
            description: '',
            color: '#4285F4',
            isHome: false,
            long: 13.055,
            lat: 47.8095,
        };
    }

    public constructor(defaultValues?: Partial<FlowForm.FormValues<SavedLocationForm>>) {
        super(savedLocationFormSchema, defaultValues);
        this.addScreen('main', FlowForm.createFlowScreen(SavedLocationFormScreen));
        this.addForm(
            'map',
            new MapSelectPositionForm({
                ...defaultValues,
            })
        );
    }

    public toRequest(): SavedLocationRequest {
        return {
            name: this.values.name,
            description: this.values.description,
            color: this.values.color,
            latitude: this.values.lat,
            longitude: this.values.long,
            isHome: this.values.isHome,
        };
    }
}
