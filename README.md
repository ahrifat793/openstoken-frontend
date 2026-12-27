# OPEN STOKEN AI ফ্রন্টএন্ড

Next.js দিয়ে তৈরি। কোন কোড কোথায় থাকবে তা `ফ্রন্টএন্ডের প্রজেক্ট স্ট্রাকচার.md`-এ আছে।

## Docker-এ চালানো

আগে ব্যাকএন্ড চালু থাকতে হবে, কারণ ফ্রন্টএন্ড তার Docker নেটওয়ার্ক ব্যবহার করে। এরপর এই ফোল্ডারে:

| কাজ | কমান্ড |
|---|---|
| চালু করা, বা কোড বদলের পর আবার চালু করা | `docker compose -f docker/docker-compose.yml up -d --build` |
| লগ দেখা | `docker compose -f docker/docker-compose.yml logs -f web` |
| বন্ধ করা | `docker compose -f docker/docker-compose.yml down` |

অ্যাপ: `http://localhost:3000`। ব্যাকএন্ডের সাথে যোগাযোগ ঠিক আছে কি না দেখা যায় `http://localhost:3000/api/health`-এ।

## কোড লেখার সময়

`.env.example` কপি করে `.env` বানাতে হবে। এরপর:

| কাজ | কমান্ড |
|---|---|
| প্যাকেজ ইনস্টল | `npm install` |
| চালু করা, কোড বদলালে সাথে সাথে দেখা যায় | `npm run dev` |
| সব যাচাই: টাইপ, বিল্ড ও FastAPI-এর ঠিকানা ফাঁস | `npm run check` |

Docker ও `npm run dev` একসাথে চালানো যাবে না, দুটোই `3000` পোর্ট ব্যবহার করে।
