export const MENU_ITEM_SELECTOR =
	'[data-menu-item], [data-menu-checkbox-item], [data-menu-radiogroup-item], [data-menu-sub-trigger]';

export const DEFAULT_MENU_TRIGGER_SELECTOR = '[data-menu-trigger]';
export const MENU_VARIANT_BEHAVIOR = 'MENU_VARIANT_BEHAVIOR';

export type MenuHorizontalKey = 'ArrowLeft' | 'ArrowRight';

export type MenuHorizontalKeyParams = {
	event: KeyboardEvent;
	key: MenuHorizontalKey;
	target: HTMLElement;
	closeSubmenu?: () => void;
	focusSubTrigger?: () => void;
};

export type MenuVariantBehavior = {
	triggerSelector?: string;
	handleHorizontalInContent?: (params: MenuHorizontalKeyParams) => boolean;
	handleHorizontalInSubContent?: (params: MenuHorizontalKeyParams) => boolean;
};

export const isPrevHorizontalKey = (dir: 'ltr' | 'rtl', key: MenuHorizontalKey) => {
	return dir === 'rtl' ? key === 'ArrowRight' : key === 'ArrowLeft';
};
