import z from 'zod';
import EventScreen from '#lib/app/calendar/forms/EventScreen.svelte';
import { FlowForm } from '#lib';
import MapSelectPositionScreen from '../MapSelectPositionScreen.svelte';

const mapSelectPositionSchema = z.object({
    lat: z
        .number({ error: 'Latitude is required' })
        .min(-90, 'Latitude must be at least -90')
        .max(90, 'Latitude must be at most 90'),
    long: z
        .number({ error: 'Longitude is required' })
        .min(-180, 'Longitude must be at least -180')
        .max(180, 'Longitude must be at most 180'),
});

type MapSelectPositionValues = z.infer<typeof mapSelectPositionSchema>;

export class MapSelectPositionForm extends FlowForm.FormBase<
    typeof mapSelectPositionSchema
> {
    protected defaults(): MapSelectPositionValues {
        return {
            long: 13.055,
            lat: 47.8095,
        };
    }

    public constructor(
        defaultValues?: Partial<FlowForm.FormValues<MapSelectPositionForm>>
    ) {
        super(mapSelectPositionSchema, defaultValues);
        this.addScreen('main', FlowForm.createFlowScreen(MapSelectPositionScreen));
    }
}
