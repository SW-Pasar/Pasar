# Pasar — neighbourhood marketplace

A production-ready marketplace where people list items to sell and buyers contact
them privately. Built with **Next.js + Supabase + Vercel**. No on-site payments.

- Browse, search, and filter listings by category
- Sign up / log in (email + password)
- Post listings with up to 5 photos
- Private "contact seller" relay (the seller's email is never shown publicly)
- Seller dashboard: your listings + buyer messages
- Report button + moderation groundwork
- Row Level Security so users can only touch their own data

---

## What you need first

1. **Node.js** (version 18 or newer). Download the LTS installer from nodejs.org,
   install it, then check it worked by opening a terminal and running:
   ```
   node -v
   ```
2. A free **Supabase** account (supabase.com) — your database.
3. A free **GitHub** account (github.com) and **Vercel** account (vercel.com) — for deploying.

---

## Part A — Set up the database (Supabase)

1. On supabase.com click **New project**. Choose the **Singapore** region. Set and
   save a database password.
2. When it's ready, go to **Storage → New bucket**. Name it exactly `listing-photos`
   and turn **Public bucket** ON. Create it.
3. Go to **SQL Editor → New query**. Open `supabase/schema.sql` from this project,
   copy everything, paste it in, and click **Run**. You should see "Success".
4. Go to **Project Settings → API** and copy two values:
   - **Project URL**
   - **anon public** key
   (Keep the *service_role* key private — it is not used by this app's front-end.)
5. For easy testing: go to **Authentication → Sign In / Providers → Email** and turn
   **Confirm email** OFF while you test, so new accounts log in immediately. Turn it
   back ON before real launch (see the go-live checklist).

---

## Part B — Run it on your computer

1. Unzip this project and open a terminal inside the `pasar` folder.
2. Install the code libraries:
   ```
   npm install
   ```
3. Make your settings file. Copy `.env.local.example` to a new file named
   `.env.local`, then paste in the two values from Part A step 4:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR-ANON-PUBLIC-KEY
   ```
4. Start it:
   ```
   npm run dev
   ```
5. Open http://localhost:3000 . Sign up, post a listing with a photo, and try the
   contact form. Messages appear in the seller's **Dashboard**.

---

## Part C — Put it live (GitHub + Vercel)

1. Create a new **empty** repository on GitHub (no README).
2. In your terminal, inside the `pasar` folder, run these one at a time
   (replace the URL with your repo's URL):
   ```
   git init
   git add .
   git commit -m "Pasar marketplace"
   git branch -M main
   git remote add origin https://github.com/YOUR-NAME/YOUR-REPO.git
   git push -u origin main
   ```
3. Go to vercel.com → **Add New → Project** → **Import** your GitHub repo.
4. Before clicking Deploy, open **Environment Variables** and add the same two:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Click **Deploy**. In ~1 minute you'll get a live URL like
   `https://your-project.vercel.app`.
6. Tell Supabase about your live address: **Authentication → URL Configuration**.
   Set **Site URL** to your Vercel URL, and add it under **Redirect URLs** too.
   (This makes signup/login email links point to your real site.)

---

## Part D — Use your own domain (optional)

1. Buy a domain (e.g. from Namecheap or Cloudflare).
2. In Vercel: **Project → Settings → Domains → Add**, type your domain, and follow
   the DNS instructions it shows.
3. Update the Supabase **Site URL / Redirect URLs** (Part C step 6) to your domain.

---

## Go-live checklist (before real users)

- [ ] Turn **Confirm email** back ON in Supabase Auth.
- [ ] Set Supabase **Site URL / Redirect URLs** to your real domain.
- [ ] Write **Terms of Service** and a **Privacy Policy** (PDPA applies in Singapore).
      Have a lawyer review them. Add links in the footer.
- [ ] Decide your prohibited-items rules and how you'll review **reports**.
      (Reports are stored in the `reports` table; read them with the service_role key
      in a private admin view or directly in the Supabase dashboard.)
- [ ] Turn on **Point-in-Time Recovery / backups** in Supabase for your data.
- [ ] Consider rate-limiting the contact form to reduce spam.

## Where things live (for when you want to change something)

- Pages: `app/` (home `page.js`, `listing/[id]`, `sell`, `dashboard`, `login`)
- Look & feel / colours: `tailwind.config.js` and `app/globals.css`
- Categories & price formatting: `lib/constants.js`
- Database connection: `lib/supabase/`
- Database structure & security rules: `supabase/schema.sql`
