# Setting up the Supabase project (hhhwbinezpuzocjbztgk)

The site's code points at this project directly (`src/integrations/supabase/config.ts`), so no hosting environment variables are needed for Supabase.

## 1. Create the database (once)

1. Open https://supabase.com/dashboard/project/hhhwbinezpuzocjbztgk
2. Left menu → **SQL Editor** → **New query**.
3. Paste the whole of `supabase/setup-remote.sql` and click **Run**. It should finish with "Success".

This creates every table (blogs, case studies, events, white papers, glossary, contact enquiries, admin roles), their security rules, the booked-slots function and the `resources` file bucket.

## 2. Add the admin users

People whose email is on the invite list become admins automatically when their account is created.

1. SQL Editor → New query → run (use the real admin emails):

   ```sql
   insert into public.admin_invites (email) values
     ('design@spintadigital.com'),
     ('kainaz.e@fcc.uk')
   on conflict (email) do nothing;
   ```

2. Left menu → **Authentication** → **Users** → **Add user** → **Create new user**. Enter the email and a password, and tick **Auto Confirm User**.
3. That person can now sign in at `https://www.fcc-solutions.co.uk/auth` and open `/admin`.

## 3. Sign-in settings

Authentication → **URL Configuration**:
- **Site URL**: `https://www.fcc-solutions.co.uk`
- **Redirect URLs**: add `https://www.fcc-solutions.co.uk/**`

## 4. Optional: secret key on the server

Creating admins from inside the website's admin screen needs the project's **service role key** on the server, as the environment variable `FCC_SUPABASE_SERVICE_ROLE_KEY`. Never put it in the code: the repository is public. Without it, add admins with step 2.
