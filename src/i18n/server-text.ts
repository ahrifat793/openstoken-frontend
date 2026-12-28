import type { Lang } from '@/lib/preferences';

/**
 * Messages of FastAPI and our API in Bangla, and under them names from the database.
 * What is not here is shown as it is, for example a menu that an admin has renamed.
 */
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
    'The current password is wrong.': 'এখনকার পাসওয়ার্ডটি ভুল।',
    'Enter a valid phone number': 'সঠিক ফোন নম্বর লেখো',
    'This department does not exist.': 'এই বিভাগটি আর নেই।',
    'Use a JPG, PNG or WebP file.': 'JPG, PNG বা WebP ছবি দাও।',
    "You don't have access to this page.": 'এই পেজ দেখার অনুমতি তোমার নেই।',
    'An account with this email already exists.': 'এই ইমেইলে আগে থেকেই অ্যাকাউন্ট আছে।',
    'This user does not exist.': 'এই ইউজার আর নেই।',
    "You can't make your own account inactive.": 'নিজের অ্যাকাউন্ট বন্ধ করা যায় না।',
    "You can't delete your own account.": 'নিজের অ্যাকাউন্ট ডিলিট করা যায় না।',
    'There must be at least one other admin.': 'অন্তত আরেকজন অ্যাডমিন থাকতে হবে।',
    'This menu does not exist.': 'এই মেনু আর নেই।',
    'Another menu has this name.': 'আরেকটা মেনুর এই নাম আছে।',
    'Send every menu exactly once.': 'মেনুর তালিকা এর মধ্যে বদলে গেছে। পেজটা আবার খোলো।',
    'Only admins can use this.': 'এটা শুধু অ্যাডমিন ব্যবহার করতে পারে।',
    'This job does not exist.': 'এই জবটা আর নেই।',
    'The last date to apply has already passed.': 'আবেদনের শেষ দিন পার হয়ে গেছে।',
    'This resource does not exist.': 'এই রিসোর্সটা আর নেই।',
    'This category does not exist.': 'এই ক্যাটাগরিটা আর নেই।',
    "The link can't have spaces": 'লিংকে ফাঁকা জায়গা থাকতে পারবে না',
    'Enter a full link that starts with https://': 'https:// দিয়ে শুরু পুরো লিংক দাও',

    'You already added this semester.': 'এই সেমিস্টার আগেই যোগ করেছ।',
    'This semester does not exist.': 'এই সেমিস্টারটা আর নেই।',
    'This course is already in that semester.': 'এই কোর্সটা ওই সেমিস্টারে আগে থেকেই আছে।',
    'This course does not exist.': 'এই কোর্সটা আর নেই।',
    'Completed your resume': 'রিজিউমি শেষ করেছ',

    'This task does not exist.': 'এই টাস্কটা আর নেই।',
    'This task is marked as done when you finish the work.': 'কাজটা শেষ হলে এই টাস্ক নিজে থেকেই শেষ হবে।',
    'Complete your resume': 'রিজিউমি পুরো করো',
    'Take a mock interview': 'মক ইন্টারভিউ দাও',
    'This resume does not exist.': 'এই রিজিউমিটা আর নেই।',
    "An uploaded resume can't be edited. Upload a new file.": 'আপলোড করা রিজিউমি এডিট করা যায় না। নতুন ফাইল আপলোড করো।',
    'The file of this resume is missing.': 'এই রিজিউমির ফাইলটা পাওয়া যাচ্ছে না।',
    'Use a PDF file.': 'PDF ফাইল দাও।',
    "We can't find text in this PDF. Upload one that is not a scan or photo.": 'এই PDF-এ কোনো লেখা পাওয়া যায়নি। স্ক্যান বা ছবি নয়, এমন PDF দাও।',
    "This PDF can't be opened. It may be damaged or locked.": 'এই PDF খোলা যাচ্ছে না। ফাইলটা নষ্ট বা লক করা হতে পারে।',
    "This PDF can't be read. It may be damaged.": 'এই PDF পড়া যাচ্ছে না। ফাইলটা নষ্ট হতে পারে।',

    'This chat does not exist.': 'এই চ্যাটটা আর নেই।',
    'Please wait until the last one is finished.': 'আগেরটা শেষ হওয়া পর্যন্ত একটু অপেক্ষা করো।',
    'The AI service is busy. Please try again in a moment.': 'AI এখন ব্যস্ত। একটু পর আবার চেষ্টা করো।',
    'The AI service is closed right now. Please try again later.': 'AI সার্ভিস এখন বন্ধ আছে। পরে আবার চেষ্টা করো।',
    "We can't help with this request.": 'এই ব্যাপারে আমরা সাহায্য করতে পারব না।',
    'The connection was lost before the answer was finished.': 'উত্তর শেষ হওয়ার আগেই সংযোগ কেটে গেছে।',
    'Which career is best for me?': 'আমার জন্য কোন ক্যারিয়ার সবচেয়ে ভালো?',
    'How can I improve my CGPA?': 'আমার CGPA কীভাবে বাড়াব?',
    'How to learn Python?': 'Python কীভাবে শিখব?',
    'How to learn AI?': 'AI কীভাবে শিখব?',
    'Suggest me a project': 'আমাকে একটা প্রজেক্টের আইডিয়া দাও',
    'How to prepare for an interview?': 'ইন্টারভিউয়ের প্রস্তুতি কীভাবে নেব?',
    'Create my study plan': 'আমার জন্য একটা পড়ার প্ল্যান বানাও',

    Dashboard: 'ড্যাশবোর্ড',
    'Career Confusion': 'ক্যারিয়ার ভাবনা',
    Academic: 'একাডেমিক',
    'AI Mentor': 'AI মেন্টর',
    'Internship & Jobs': 'ইন্টার্নশিপ ও জব',
    Resources: 'রিসোর্স',
    Users: 'ইউজার',
    'Menu permission': 'মেনুর অনুমতি',
    'Manage jobs': 'জব সাজাও',
    'Manage resources': 'রিসোর্স সাজাও',
    Settings: 'সেটিংস',

    'Computer Science and Engineering': 'কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিং',
    'Electrical and Electronic Engineering': 'ইলেকট্রিক্যাল অ্যান্ড ইলেকট্রনিক ইঞ্জিনিয়ারিং',
    'Business Administration': 'ব্যবসায় প্রশাসন',
    English: 'ইংরেজি',
    Pharmacy: 'ফার্মেসি',
    'Textile Engineering': 'টেক্সটাইল ইঞ্জিনিয়ারিং',

    'Programming & Development': 'প্রোগ্রামিং ও ডেভেলপমেন্ট',
    'AI & Machine Learning': 'AI ও মেশিন লার্নিং',
    'Data Science & Analysis': 'ডেটা সায়েন্স ও অ্যানালাইসিস',
    'Web Development': 'ওয়েব ডেভেলপমেন্ট',
    'Career Growth': 'ক্যারিয়ার গড়া',

    'Data structures': 'ডেটা স্ট্রাকচার',
    Communication: 'যোগাযোগ',
    'Building apps': 'অ্যাপ বানানো',
    'Working with data': 'ডেটা নিয়ে কাজ',
    'Artificial intelligence': 'কৃত্রিম বুদ্ধিমত্তা',
    Design: 'ডিজাইন',
    Security: 'সাইবার নিরাপত্তা',
    Teaching: 'শিক্ষকতা',
    Business: 'ব্যবসা',
};

/** Messages with something inside that changes */
const patterns: [RegExp, string][] = [
    [/^Too many wrong passwords\. Try again in (\d+) minutes\.$/, 'অনেকবার ভুল পাসওয়ার্ড দেওয়া হয়েছে। $1 মিনিট পর আবার চেষ্টা করো।'],
    [/^value is not a valid email address.*$/, 'ইমেইল ঠিকানাটি ঠিক নেই'],
    [/^String should have at least (\d+) characters?$/, 'অন্তত $1টি অক্ষর লাগবে'],
    [/^The file is too big\. The limit is (\d+) MB\.$/, 'ফাইলটি অনেক বড়। সর্বোচ্চ $1 MB দেওয়া যাবে।'],
    [/^The PDF is too long\. The limit is (\d+) pages\.$/, 'PDF অনেক বড়। সর্বোচ্চ $1 পৃষ্ঠা দেওয়া যাবে।'],
    [/^You can keep up to (\d+) resumes\.$/, 'সর্বোচ্চ $1টি রিজিউমি রাখা যায়।'],
    [/^You have reached today's limit of (\d+)\. Please come back tomorrow\.$/, 'আজকের $1টির সীমা শেষ। কাল আবার এসো।'],
    [/^Semester (\d+)$/, 'সেমিস্টার $1'],
    [/^Marks are low \((.+)\)$/, 'নম্বর কম ($1)'],
    [/^Attendance is low \((.+)\)$/, 'উপস্থিতি কম ($1)'],
    [/^Added (.+) result$/, '$1: রেজাল্ট যোগ করেছ'],
    [/^Updated (.+) result$/, '$1: রেজাল্ট বদলেছ'],
    [/^New plan: (.+)$/, 'নতুন প্ল্যান: $1'],
    [/^Finished: (.+)$/, 'শেষ করেছ: $1'],
    [/^Finished a mock interview: (.+)$/, 'মক ইন্টারভিউ দিয়েছ: $1'],
    [/^Input should be a valid URL.*$/, 'লিংকটা ঠিক নেই'],
    [/^List should have at most (\d+) items? after validation, not \d+$/, 'সর্বোচ্চ $1টি দেওয়া যাবে'],
    [/^String should have at most (\d+) characters?$/, 'সর্বোচ্চ $1টি অক্ষর দেওয়া যাবে'],
];

export function translateServerText(lang: Lang, message: string) {
    const text = message.replace(/^Value error, /, '');
    if (lang === 'en') return text;
    const pattern = patterns.find(([test]) => test.test(text));
    return pattern ? text.replace(pattern[0], pattern[1]) : (messages[text] ?? text);
}
