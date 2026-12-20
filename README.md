# Teggi Hospital HMS

Hospital management web app for Teggi Hospital, Bilagi: dashboard, OPD, admissions and beds, ward charts, lab, vaccines, pharmacy, billing, follow-ups, calls, referrals and approved replies. Staff sign in with their own email and password. The administrator approves each account and chooses what receptionists can use.

## One-time setup

1. **Create the database.** Sign in to [supabase.com](https://supabase.com) with the hospital email and create a new project named `teggi-hms`, region **South Asia (Mumbai)**. Keep the database password somewhere safe.
2. **Run the setup script.** In the project, open **SQL Editor → New query**, paste everything from `schema.sql`, and press **Run**.
3. **Set the website address for sign-in emails.** Open **Authentication → URL Configuration**. Set **Site URL** to `https://teggihospital-afk.github.io/teggi-hms-/` and add the same address under **Redirect URLs**.
4. **Connect the app.** Open **Project Settings → API keys** (or **API**). Copy the **Project URL** and the **publishable / anon key** into `config.js`. Never use the `service_role` or secret key here.
5. **Turn on the website.** In this GitHub repository open **Settings → Pages**, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, and Save. After a minute the app is live at the address in step 3.
6. **Create the administrator first.** Open the website, tap **Create your account**, and sign up as Dr. Teggi. The first account becomes Administrator automatically.
7. **Add staff.** Each staff member signs up with their own email. They wait for approval; approve them under **Staff & roles**. Choose what receptionists can do under **Permissions**.

## Roles

- **Administrator:** everything, plus staff approval, permissions, settings and the activity log.
- **Receptionist:** only the features switched on under Permissions. The database enforces these rules, so a hidden feature cannot be used by other means.

## Good practice

- One login per person. Never share passwords. Block a login straight away when someone leaves.
- On the free Supabase plan there are no automatic backups and a project pauses after 7 days without use. Download a full backup weekly from **Records & tools**, or move to the paid plan for daily backups.
- Children's records need parent consent under the DPDP Act 2023. Record WhatsApp and referral-sharing consent on each patient.
