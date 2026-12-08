export const generateId = () => {
    return Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 9);
};
export const isValidHexColor = (color: string) => /^#[0-9A-Fa-f]{6}$/.test(color);
export const isStringEmpty = (str: string) => !str?.trim();

export const getContrastColor = (
    hexColor: string,
    lightColor = '#fff',
    darkColor = 'var(--color-main-foreground)'
) => {
    let hex = hexColor.replace('#', '');
    if (hex.length === 3) {
        hex = hex
            .split('')
            .map((c) => c + c)
            .join('');
    }

    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);

    const [rs, gs, bs] = [r, g, b].map((c) => {
        const s = c / 255;
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    const luminance = 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;

    return luminance > 0.35 ? darkColor : lightColor;
};
