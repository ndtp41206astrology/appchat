export const encodeEmoji = (text: string) => {
    return text.replace(/[\u{10000}-\u{10FFFF}]/gu, (char) => {
        return `&#${char.codePointAt(0)};`;
    });
};

export const decodeEmoji = (text: string) => {
    return text.replace(/&#(\d+);/g, (match, digits) => {
        const code = Number(digits);

        if (code < 0x10000 || code > 0x10ffff) return match;

        return String.fromCodePoint(code);
    });
};