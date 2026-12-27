import type { Lang } from '@/lib/preferences';

/** Messages of FastAPI and our API in Bangla. A message that is not here is shown in English. */
const messages: Record<string, string> = {
    'Something went wrong. Please try again.': 'কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করো।',
    'Could not connect. Check your internet and try again.': 'সংযোগ করা যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করো।',
    'This request is not allowed.': 'এই অনুরোধটি অনুমোদিত নয়।',
    'Some of the information is not valid': 'কিছু তথ্য ঠিক নেই',
    'Sign in to continue.': 'চালিয়ে যেতে সাইন ইন করো।',
    'An account with this email already exists. Sign in or reset your password.':
        'এই ইমেইলে আগে থেকেই অ্যাকাউন্ট আছে। সাইন ইন করো অথবা পাসওয়ার্ড রিসেট করো।',
    'The code is wrong or has expired. Try again or get a new one.': 'কোডটি ভুল অথবা মেয়াদ শেষ। আবার চেষ্টা করো বা নতুন কোড নাও।',
    'The email or password is wrong.': 'ইমেইল অথবা পাসওয়ার্ড ভুল।',
    'Confirm your email before you sign in.': 'সাইন ইন করার আগে ইমেইল নিশ্চিত করো।',
    'This account is inactive.': 'এই অ্যাকাউন্টটি বন্ধ আছে।',
    'Use your @seu.edu.bd email': 'তোমার @seu.edu.bd ইমেইল দাও',
};

/** Messages with something inside that changes */
const patterns: [RegExp, string][] = [
    [/^Too many wrong passwords\. Try again in (\d+) minutes\.$/, 'অনেকবার ভুল পাসওয়ার্ড দেওয়া হয়েছে। $1 মিনিট পর আবার চেষ্টা করো।'],
    [/^value is not a valid email address.*$/, 'ইমেইল ঠিকানাটি ঠিক নেই'],
    [/^String should have at least (\d+) characters?$/, 'অন্তত $1টি অক্ষর লাগবে'],
    [/^String should have at most (\d+) characters?$/, 'সর্বোচ্চ $1টি অক্ষর দেওয়া যাবে'],
];

export function translateServerText(lang: Lang, message: string) {
    const text = message.replace(/^Value error, /, '');
    if (lang === 'en') return text;
    const pattern = patterns.find(([test]) => test.test(text));
    return pattern ? text.replace(pattern[0], pattern[1]) : (messages[text] ?? text);
}
