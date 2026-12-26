const zone = "Africa/Cairo";
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: zone });
const time = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: zone });

export const formatDay = (value: Date | string) => day.format(new Date(value));
export const formatTime = (value: Date | string) => time.format(new Date(value));
