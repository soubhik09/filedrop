# FileDrop - Setup Guide

## 1. Supabase Project Setup

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Note your **Project URL** and **anon/public key** from Settings > API
3. Note your **service_role key** from Settings > API (keep this secret!)
4. Get your **Database URL** from Settings > Database > Connection string (URI format)

## 2. Enable OAuth Providers

### Google OAuth
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project → APIs & Services → Credentials
3. Create OAuth 2.0 Client ID
4. Add redirect URL: `https://<your-supabase-ref>.supabase.co/auth/v1/callback`
5. In Supabase Dashboard → Authentication → Providers → Google:
   - Enable Google
   - Add Client ID and Client Secret

### GitHub OAuth
1. Go to GitHub Settings → Developer Settings → OAuth Apps → New OAuth App
2. Authorization callback URL: `https://<your-supabase-ref>.supabase.co/auth/v1/callback`
3. In Supabase Dashboard → Authentication → Providers → GitHub:
   - Enable GitHub
   - Add Client ID and Client Secret

## 3. Create Storage Bucket with Policies

In Supabase SQL Editor, run:

```sql
-- Create the storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('filedrop', 'filedrop', true)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to upload their own files
CREATE POLICY "Users can upload their own files"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'filedrop'
  AND auth.role() = 'authenticated'
  AND (storage.foldername(name))[1] = 'uploads'
  AND (storage.foldername(name))[2] = auth.uid()::text
);

-- Allow users to delete their own files
CREATE POLICY "Users can delete their own files"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'filedrop'
  AND (storage.foldername(name))[1] = 'uploads'
  AND (storage.foldername(name))[2] = auth.uid()::text
);

-- Public read access (for shareable links)
CREATE POLICY "Public read access"
ON storage.objects FOR SELECT
USING (bucket_id = 'filedrop');
```

## 4. Environment Variables

Copy `.env.local` and fill in your values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
DATABASE_URL=postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 5. Prisma Migration

```bash
# Generate Prisma client
npx prisma generate

# Push schema to database (creates tables)
npx prisma db push

# Or create a migration
npx prisma migrate dev --name init
```

**Important:** The `User` table uses Supabase Auth user IDs. Users are automatically synced when they sign up or log in via the auth callback.

## 6. Run Locally

```bash
# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## 7. Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Or connect via GitHub:
# 1. Push your code to GitHub
# 2. Go to vercel.com → New Project → Import from GitHub
# 3. Add environment variables in Vercel dashboard
# 4. Deploy
```

### Vercel Environment Variables
Add all variables from `.env.local` in Vercel → Settings → Environment Variables.

**Important:** Update these for production:
- `NEXT_PUBLIC_APP_URL` = `https://your-domain.vercel.app`
- Supabase OAuth redirect URLs must include the production URL

### Update Supabase OAuth Redirect URLs
In Supabase Dashboard → Authentication → URL Configuration:
- Site URL: `https://your-domain.vercel.app`
- Redirect URLs: Add `https://your-domain.vercel.app/auth/callback`

## 8. Expired File Cleanup (Vercel Cron)

Create `vercel.json` in the project root:

```json
{
  "crons": [
    {
      "path": "/api/cron/cleanup",
      "schedule": "0 3 * * *"
    }
  ]
}
```

Then create the cleanup API route at `app/api/cron/cleanup/route.ts`:

```typescript
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createServiceRoleClient } from "@/lib/supabase-server";

export async function GET(request: Request) {
  // Verify this is from Vercel Cron
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const expiredFiles = await prisma.file.findMany({
    where: {
      expiresAt: { lte: new Date() },
    },
  });

  const supabase = await createServiceRoleClient();

  for (const file of expiredFiles) {
    await supabase.storage.from("filedrop").remove([file.storedPath]);
    await prisma.user.update({
      where: { id: file.userId },
      data: { storageUsed: { decrement: file.size } },
    });
  }

  await prisma.file.deleteMany({
    where: { expiresAt: { lte: new Date() } },
  });

  return NextResponse.json({ deleted: expiredFiles.length });
}
```

Add `CRON_SECRET` to your Vercel environment variables for security.
