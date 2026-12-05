export const PHONE_DISPLAY = "(949) 482-2940";
export const PHONE_E164 = "+19494822940";
export const SMS_BODY = "Hi DJ, I run a ___ business and I'm looking to build ___";

// "?&body=" works on both iOS and Android
export const SMS_HREF = `sms:${PHONE_E164}?&body=${encodeURIComponent(SMS_BODY)}`;
