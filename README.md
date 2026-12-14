# Life Groups Central

A hub for running church life groups: members and roles, tasks, weekly meeting plans, attendance, birthday and follow-up reminders, a discipleship track, personal growth journals, prayer logs, scripture memory, a Bible study library and visitor follow-up. It supports many groups at once, with an overview for church leadership.

It is a static website (no build step) that uses **Firebase Authentication** for sign-in and **Cloud Firestore** for data, and is hosted free on **GitHub Pages**.

## Who can do what

| Role | Sees | Can change |
|---|---|---|
| **Church leadership** | Every group, plus the All groups overview | Everything: creates groups, invites overseers and other leaders |
| **Leader/Overseer** | Everything in their own group only | Everything in their group, and who has access to it (mentors, disciples, visitors) |
| **Mentor** | Everything in their group | Everything in their group's data (not access) |
| **Disciple** | Home, weekly plan, scripture, study library, prayer requests shared with the group, their own growth journal | Their own prayer requests and journal entries, and ticking verses they've memorized |
| **Visitor** | Home, weekly plan, scripture, prayer requests shared with the group | Their own prayer requests |

Phone numbers, emails, birthdays and notes are visible only to overseers, mentors and leadership. These rules are enforced by Firestore security rules on the server (`firestore.rules`), not only hidden in the app.

## Setup

### 1. Firebase project
1. Go to <https://console.firebase.google.com>, **Add project**. Google Analytics is optional.
2. **Build → Authentication → Get started.** On the **Sign-in method** tab, enable **Email/Password**. Optionally enable **Google**.
3. **Build → Firestore Database → Create database.** Choose a location near you and **production mode**.
4. **Project settings (gear) → Your apps → Web (`</>`)**. Register the app (Hosting not needed) and copy the `firebaseConfig` object.

### 2. Connect the app
1. Paste the config into `firebase-config.js` in place of `null`.
2. Open `firestore.rules` and check that `bootstrapLeaders()` lists the email of the first church leadership account (currently `lgcentralsupport@gmail.com`).
3. In the Firebase console, open **Firestore Database → Rules**, paste the whole contents of `firestore.rules` and click **Publish**.

### 3. Put it online with GitHub Pages
1. Push these files to a GitHub repository.
2. In the repo: **Settings → Pages → Build and deployment → Deploy from a branch**, choose `main` and `/ (root)`, then **Save**. After a minute your site is at `https://<your-user>.github.io/<repo>/`.
3. In Firebase, go to **Authentication → Settings → Authorized domains → Add domain** and add `<your-user>.github.io`.

### Custom domain (lifegroupscentral.com)
The `CNAME` file in this repo tells GitHub Pages to serve the site at `lifegroupscentral.com`.
1. At your domain registrar, add these DNS records (delete any existing A/AAAA records for `@` first, such as a parking page):
   - `A` records for `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `AAAA` records for `@`: `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`
   - `CNAME` record for `www`: `<your-user>.github.io`
2. In the repo: **Settings → Pages → Custom domain**, enter `lifegroupscentral.com` and save. When the DNS check passes, tick **Enforce HTTPS** (the certificate can take up to an hour).
3. In Firebase **Authorized domains**, also add `lifegroupscentral.com` and `www.lifegroupscentral.com`.

### 4. First sign-in
1. Open the site and click **Create an account**, using the leadership email from step 2.
2. Confirm your email from the link Firebase sends, then click **I've confirmed it**. You're now church leadership.
3. Create your groups, or click **Add two sample groups to try it out** (you can clear them later).
4. On **All groups**, invite each group's overseer by email. In a group's **Group access** tab, overseers invite mentors, disciples and visitors.
5. Send people the site link. They create an account **with the email you invited** and join automatically once they confirm it.

## Demo mode
While `firebase-config.js` exports `null`, the app opens in demo mode with sample data so you can look around. Nothing is saved.

## Reminders on your phone
The Reminders page downloads calendar files (`.ics`). Open one on your phone or computer to add birthdays (repeating yearly) and follow-ups to Google Calendar, Apple Calendar or Outlook.

## Costs
Firebase's free Spark plan covers a typical church: 50,000 document reads and 20,000 writes a day, 1 GiB of storage. GitHub Pages is free for public repositories.

## Files
- `index.html`: page layout and styles
- `app.js`: the app
- `firebase-config.js`: your Firebase project settings
- `sample-data.js`: sample groups for demo mode and the sample button
- `firestore.rules`: the security rules to publish in Firebase
- `firebase.json`: lets the Firebase CLI deploy the rules (`firebase deploy --only firestore:rules`) or run local emulators
