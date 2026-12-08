import { calendarStore } from '../stores/calendarStore.svelte';
import { calendarCalculationUtil } from '../utils/calendarCalculationUtils';

export const calendarDataAdapter = {
    getWeekLayout(date: Date) {
        const items = calendarStore.getItemsForWeekOf(date);
        return calendarCalculationUtil.convertItemsForWeek(date, items);
    },
    getMonthLayout(date: Date) {
        const items = calendarStore.getItemsForMonthOf(date);
        return calendarCalculationUtil.convertItemsForMonth(date, items);
    },
};
