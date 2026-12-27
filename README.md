# Crypto Trading Platform - Supabase Edition

Криптовалютын арилжааны платформ - Supabase, Google OAuth, Stripe, Gemini AI.

---

## Боломжууд

- **Бодит цагийн криптовалютын үнэ** (CoinGecko API)
- **TradingView график** (RSI, SMA, EMA)
- **AI график шинжилгээ** (Google Gemini AI)
- **Google OAuth нэвтрэлт** (Supabase Auth)
- **Stripe төлбөр** (Subscription)
- **MetaMask wallet** холболт

---

## Технологи

| Хэсэг | Технологи |
|-------|-----------|
| Frontend | Next.js 14, React, TailwindCSS |
| Database | Supabase PostgreSQL |
| Auth | Supabase Auth + Google OAuth |
| Төлбөр | Stripe |
| AI | Google Gemini API |

---

## Суулгалтын заавар

### Шаардлага
- Node.js 18+
- Google Cloud Console account
- Supabase account
- Stripe account

---

## 1. Supabase Project үүсгэх

1. https://supabase.com руу очно
2. **New Project** дарна
3. Project name: `crypto-trading`
4. Database password тохируулна
5. Region сонгоно
6. **Create new project** дарна

### API Keys хуулах
**Settings → API** хэсгээс:
- `Project URL` → NEXT_PUBLIC_SUPABASE_URL
- `anon public` → NEXT_PUBLIC_SUPABASE_ANON_KEY
- `service_role secret` → SUPABASE_SERVICE_ROLE_KEY

---

## 2. Database Schema үүсгэх

**SQL Editor** руу очоод доорх SQL ажиллуулна:

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE,
  name TEXT,
  image TEXT,
  wallet_address TEXT UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enums
CREATE TYPE trade_type AS ENUM ('BUY', 'SELL');
CREATE TYPE trade_status AS ENUM ('PENDING', 'COMPLETED', 'CANCELLED', 'FAILED');
CREATE TYPE alert_condition AS ENUM ('ABOVE', 'BELOW');

-- Portfolio
CREATE TABLE IF NOT EXISTS portfolio (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  symbol TEXT NOT NULL,
  name TEXT NOT NULL,
  amount DOUBLE PRECISION NOT NULL,
  avg_price DOUBLE PRECISION NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, symbol)
);

-- Watchlist
CREATE TABLE IF NOT EXISTS watchlist (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  symbol TEXT NOT NULL,
  name TEXT NOT NULL,
  added_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, symbol)
);

-- Trades
CREATE TABLE IF NOT EXISTS trades (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  symbol TEXT NOT NULL,
  type trade_type NOT NULL,
  amount DOUBLE PRECISION NOT NULL,
  price DOUBLE PRECISION NOT NULL,
  total DOUBLE PRECISION NOT NULL,
  status trade_status DEFAULT 'COMPLETED',
  executed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Chart Analysis
CREATE TABLE IF NOT EXISTS chart_analysis (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  image_url TEXT,
  symbol TEXT,
  timeframe TEXT,
  trend TEXT,
  entry_point DOUBLE PRECISION,
  stop_loss DOUBLE PRECISION,
  take_profit_1 DOUBLE PRECISION,
  take_profit_2 DOUBLE PRECISION,
  take_profit_3 DOUBLE PRECISION,
  risk_reward DOUBLE PRECISION,
  confidence DOUBLE PRECISION,
  analysis TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Alerts
CREATE TABLE IF NOT EXISTS alerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  symbol TEXT NOT NULL,
  target_price DOUBLE PRECISION NOT NULL,
  condition alert_condition NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  triggered BOOLEAN DEFAULT FALSE,
  triggered_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Subscriptions
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  plan TEXT DEFAULT 'free',
  status TEXT DEFAULT 'active',
  current_period_end TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio ENABLE ROW LEVEL SECURITY;
ALTER TABLE watchlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE trades ENABLE ROW LEVEL SECURITY;
ALTER TABLE chart_analysis ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can view own portfolio" ON portfolio FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own portfolio" ON portfolio FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own portfolio" ON portfolio FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own portfolio" ON portfolio FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Users can view own watchlist" ON watchlist FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own watchlist" ON watchlist FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own watchlist" ON watchlist FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Users can view own trades" ON trades FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own trades" ON trades FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view own chart analysis" ON chart_analysis FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own chart analysis" ON chart_analysis FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own chart analysis" ON chart_analysis FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Users can view own alerts" ON alerts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own alerts" ON alerts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own alerts" ON alerts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own alerts" ON alerts FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Users can view own subscription" ON subscriptions FOR SELECT USING (auth.uid() = user_id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name, image)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.raw_user_meta_data->>'full_name'),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
```

---

## 3. Google OAuth тохируулах

### Google Cloud Console:
1. https://console.cloud.google.com руу очно
2. **APIs & Services → Credentials**
3. **Create Credentials → OAuth 2.0 Client ID**
4. Application type: `Web application`
5. Authorized redirect URIs нэмнэ:
   ```
   https://YOUR_PROJECT_ID.supabase.co/auth/v1/callback
   ```
6. `Client ID` болон `Client Secret` хуулна

### Supabase-д Google идэвхжүүлэх:
1. **Authentication → Providers → Google**
2. Enable Google ✅
3. Client ID оруулна
4. Client Secret оруулна
5. **Save**

---

## 4. Stripe тохируулах

### Stripe Dashboard:
1. https://dashboard.stripe.com руу очно
2. **Developers → API Keys** хуулна:
   - Publishable key (pk_test_...)
   - Secret key (sk_test_...)

### Products үүсгэх:
1. **Products → Add Product**
2. Pro Monthly: $29/month (recurring)
3. Pro Yearly: $290/year (recurring)
4. Price ID-уудыг хуулна (price_...)

---

## 5. Project суулгах

```bash
# Clone хийх
git clone https://github.com/Hellobraincode-lesson/15-2-Supabase-Crypto.git
cd 15-2-Supabase-Crypto

# Dependencies суулгах
npm install

# .env файл үүсгэх
cp .env.example .env
```

### .env файл тохируулах:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL="https://xxxxx.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJhbGci..."
SUPABASE_SERVICE_ROLE_KEY="eyJhbGci..."

# Site URL
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-random-secret"

# Google OAuth
GOOGLE_CLIENT_ID="xxxxx.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-xxxxx"

# Gemini AI
GEMINI_API_KEY="AIzaSy..."

# Stripe
STRIPE_SECRET_KEY="sk_test_..."
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
NEXT_PUBLIC_STRIPE_PRICE_PRO_MONTHLY="price_..."
NEXT_PUBLIC_STRIPE_PRICE_PRO_YEARLY="price_..."
```

---

## 6. Ажиллуулах

```bash
npm run dev
```

Browser: http://localhost:3000

---

## 7. Туршилт

1. **Google Login** - Sign in with Google товч дарна
2. **AI Analysis** - /ai-analysis хуудас руу очоод шинжилгээ хийнэ
3. **Stripe** - /pricing хуудас руу очоод Upgrade дарна
4. Test card: `4242 4242 4242 4242`

---

## Төслийн бүтэц

```
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── analyze/        # Gemini AI
│   │   │   ├── chart-data/     # Binance data
│   │   │   ├── crypto/         # CoinGecko
│   │   │   └── stripe/         # Payments
│   │   ├── auth/callback/      # OAuth callback
│   │   ├── ai-analysis/        # AI page
│   │   ├── pricing/            # Pricing page
│   │   └── page.tsx            # Dashboard
│   ├── components/
│   │   ├── auth/AuthButton.tsx
│   │   └── providers/
│   │       ├── AuthProvider.tsx
│   │       └── Providers.tsx
│   └── lib/supabase/
│       ├── client.ts           # Browser client
│       ├── server.ts           # Server client
│       ├── admin.ts            # Service role
│       └── middleware.ts
├── supabase/schema.sql
├── .env.example
└── package.json
```

---

## Environment Variables

| Variable | Тайлбар | Хаанаас |
|----------|---------|---------|
| NEXT_PUBLIC_SUPABASE_URL | Supabase URL | Supabase Dashboard |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | Anon key | Supabase Dashboard |
| SUPABASE_SERVICE_ROLE_KEY | Service role | Supabase Dashboard |
| GOOGLE_CLIENT_ID | Google OAuth | Google Cloud Console |
| GOOGLE_CLIENT_SECRET | Google OAuth | Google Cloud Console |
| GEMINI_API_KEY | AI API key | https://aistudio.google.com |
| STRIPE_SECRET_KEY | Stripe secret | Stripe Dashboard |
| NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY | Stripe public | Stripe Dashboard |

---

## Алдааны шийдэл

### Google OAuth ажиллахгүй
- Supabase → Authentication → Providers → Google тохиргоо шалгана
- Redirect URI зөв эсэхийг шалгана

### Stripe ажиллахгүй
- API keys зөв эсэхийг шалгана
- Price ID зөв эсэхийг шалгана

### Database холболт алдаа
- Supabase URL, Keys зөв эсэхийг шалгана

---

## License

MIT
