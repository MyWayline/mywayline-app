import type { AddressFeature } from '#lib/shared/types/Address.types.ts';

export const generateAddressLabel = ({ properties: p }: AddressFeature): string => {
    const street = [p.street, p.housenumber].filter(Boolean).join(' ');
    const locality = [p.postcode, p.city ?? p.district].filter(Boolean).join(' ');

    const primary = street || p.name || p.city || p.district || 'Selected location';

    const secondary = [
        street && p.name,
        locality,
        p.district !== p.city ? p.district : undefined,
        p.state,
        p.country,
    ].filter(Boolean);

    return [primary, ...secondary]
        .filter((value, index, array) => array.indexOf(value) === index)
        .join(', ');
};
