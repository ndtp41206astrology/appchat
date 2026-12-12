export interface MentionSegment {
    text: string;
    isMention: boolean;
}

const escapeRegExp = (value: string) => 
    value.replace (/[.*+?^${}()|[\]\\]/g, "\\$&");
//ktra tn có mention k
export const isUserMentioned = (text: string, username: string, isGroupChat: boolean,): boolean => {
    if (!isGroupChat || !text || !username) return false;

    const targets = [username.trim(), "all", "everyone"].filter(Boolean);
    const pattern = new RegExp (`(?:^|\\s)@(?:${targets.map(escapeRegExp).join("|")})(?=$|\\s|[.,!?;:])`,"i",);
    return pattern.test(text)
};
//tach text của mention riêng
export const splitTextByMentions = (text: string, allowedNames?:string[],): MentionSegment[] => {
    if (!text) return [];

    const validNames = (allowedNames ?? [])
    .map((n)=>n.trim())
    .filter(Boolean);
    const mentionPattern = validNames.length >0 ? new RegExp (`(@(?:${[...validNames, "all", "everyone"]
            .sort((a, b) => b.length - a.length)
            .map(escapeRegExp)
            .join("|")}))(?=$|\\s|[.,!?;:])`,
          "gi",): /(@[a-zA-Z0-9_.-]+)(?=$|\s|[.,!?;:])/g;
    const segments: MentionSegment[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    while((match = mentionPattern.exec(text))!==null){
        const start = match.index;
        const prevChar = start >0 ? text[start-1]:"";
//chỉ nhận @ ở đầu câu
        if (start>0 && !/\s/.test(prevChar)) {
            continue;
        }
        if(start >lastIndex) {
            segments.push ({
                text: text.slice(lastIndex,start),
                isMention:false,
            });
        }
        segments.push ({
            text:match[1],
            isMention:true,
        });
        lastIndex = start + match[1].length;
    }
    if(lastIndex<text.length) {
        segments.push({
            text:text.slice(lastIndex),
            isMention:false,
        });
    }
    return segments.length >0 ?segments:[{text,isMention:false}];
}