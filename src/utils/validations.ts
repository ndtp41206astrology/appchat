export const isRequired = (value: string): boolean => {
    return value.trim().length > 0;
}

export const isValiUserName = (username: string): boolean => {
    const ts = username.trim();
    const regex = /^[a-zA-Z0-9_]{3,20}$/;
    return regex.test(ts);
}

export const isValiPass = (pass : string): boolean => {
    return pass.length >= 6;
}