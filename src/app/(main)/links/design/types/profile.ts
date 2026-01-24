export type ProfileValue = {
    name: string;
    bio?: string;
    imageUrl?: string | null;
    email?: string;
    snsUrls?: Partial<Record<"blog" | "facebook" | "insta" | "ticktock" | "x" | "yotube" | "thread" | "phone" | "email" | "homepage", string>>;
};

export type SNSPlatform = "blog" | "facebook" | "insta" | "ticktock" | "x" | "yotube" | "thread" | "phone" | "email" | "homepage";

export type ProfileProps = {
    value: ProfileValue;
    onSave?: (next: ProfileValue) => Promise<void> | void;
};