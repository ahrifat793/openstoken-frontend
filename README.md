# OPEN STOKEN AI ফ্রন্টএন্ড

Next.js দিয়ে তৈরি। কোন কোড কোথায় থাকবে তা `ফ্রন্টএন্ডের প্রজেক্ট স্ট্রাকচার.md`-এ আছে।

## যা লাগবে

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Windows, Mac) বা Docker Engine (Linux সার্ভার)
- ব্যাকএন্ড আগে চালু থাকতে হবে। নিয়ম আছে ব্যাকএন্ড প্রজেক্টের `docs/setup.md`-এ।

ব্রাউজার শুধু ফ্রন্টএন্ডের সাথে কথা বলে। ফ্রন্টএন্ডের সার্ভার Docker-এর ভেতরের নেটওয়ার্ক দিয়ে ব্যাকএন্ডের কাছে যায়।

## নিজের কম্পিউটারে চালানো

ব্যাকএন্ড চালু করে (`docs/setup.md`-এর ৩ নম্বর অংশ) এই ফোল্ডার থেকে:

| কাজ | কমান্ড |
|---|---|
| চালু করা, বা কোড বদলের পর আবার চালু করা | `docker compose -f docker/docker-compose.yml up -d --build` |
| লগ দেখা | `docker compose -f docker/docker-compose.yml logs -f web` |
| বন্ধ করা | `docker compose -f docker/docker-compose.yml down` |

অ্যাপ: `http://localhost:3000`। ব্যাকএন্ডের সাথে যোগাযোগ ঠিক আছে কি না দেখা যায় `http://localhost:3000/api/health`-এ।

প্রথম অ্যাডমিন ব্যাকএন্ডের `python -m app.create_admin` কমান্ড দিয়ে তৈরি হয়। এরপর সেই ইমেইল ও পাসওয়ার্ড দিয়ে সাইন ইন করা যায়।

## সার্ভারে চালানো

ব্যাকএন্ড চালু করে (`docs/setup.md`-এর ৪ নম্বর অংশ) এই ফোল্ডার থেকে:

| কাজ | কমান্ড |
|---|---|
| প্রথমবার চালু করা, বা নতুন কোড আসার পর আপডেট | `docker compose -f docker/docker-compose.prod.yml up -d --build` |
| ঠিকমতো চলছে কি না দেখা (`healthy` লেখা থাকবে) | `docker compose -f docker/docker-compose.prod.yml ps` |
| লগ দেখা | `docker compose -f docker/docker-compose.prod.yml logs -f web` |

ব্যাকএন্ড ও ডেটাবেসের কোনো পোর্ট খোলা থাকে না। শুধু ফ্রন্টএন্ড খোলা থাকে, সেটাও সার্ভারের ভেতরে `127.0.0.1:3000`-এ। `3000` পোর্ট খালি না থাকলে কমান্ডের আগে `WEB_PORT=3200` লিখে অন্য পোর্ট দেওয়া যায়।

### সামনে HTTPS বসানো

**HTTPS ছাড়া সাইন ইন কাজ করবে না**, কারণ টোকেনের কুকি শুধু HTTPS-এ যায় (`localhost` বাদে)। সবচেয়ে সহজ উপায় [Caddy](https://caddyserver.com/docs/install), সে নিজেই সার্টিফিকেট আনে। `/etc/caddy/Caddyfile`-এ:

```text
example.com {
    request_body {
        max_size 10MB
    }
    reverse_proxy 127.0.0.1:3000
}
```

`example.com`-এর জায়গায় নিজের ডোমেইন বসবে, আর সেই ডোমেইন সার্ভারের IP-তে দেওয়া থাকতে হবে। এরপর `sudo systemctl reload caddy`।

Nginx হলে `client_max_body_size 10m;`, `proxy_read_timeout 90s;` ও `proxy_set_header Host $host;` লাগবে।

## কোড লেখার সময়

[Node.js 24](https://nodejs.org) লাগবে। `.env.example` কপি করে `.env` বানাতে হবে। এরপর:

| কাজ | কমান্ড |
|---|---|
| প্যাকেজ ইনস্টল | `npm install` |
| চালু করা, কোড বদলালে সাথে সাথে দেখা যায় | `npm run dev` |
| সব যাচাই: টাইপ, বিল্ড ও FastAPI-এর ঠিকানা ফাঁস | `npm run check` |
| প্যাকেজে জানা নিরাপত্তার সমস্যা আছে কি না দেখা, মাসে একবার | `npm audit` |

Docker ও `npm run dev` একসাথে চালানো যাবে না, দুটোই `3000` পোর্ট ব্যবহার করে।
