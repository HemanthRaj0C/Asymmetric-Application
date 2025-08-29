This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

# Admin Panel

This app provides an admin dashboard for reviewing member applications.

## Features
- Firebase Google OAuth authentication (restricted by allowlist of admin emails)
- Protected routes (`/dashboard`, `/applications`)
- List of member applications from Firestore collection `memberApplications`
- Inline remark editing with debounced auto-save
- Checked toggle to mark application reviewed

## Environment Variables
Create a `.env.local` in `front-end-admin` with:
```
NEXT_PUBLIC_FIREBASE_API_KEY=your_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
NEXT_PUBLIC_ADMIN_EMAILS=admin1@example.com,admin2@example.com
```
`NEXT_PUBLIC_ADMIN_EMAILS` is a comma-separated list of Google account emails allowed to access the admin interface.

## Firestore Rules (example)
Combined rules for public submissions and admin access:
```js
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    function isAdmin() {
      return request.auth != null &&
        request.auth.token.email in ["admin1@example.com", "admin2@example.com"]; // keep in sync with NEXT_PUBLIC_ADMIN_EMAILS
    }
    
    match /member_applications/{docId} {
      function isValidData() {
        return request.resource.data.keys().hasAll([
          'name', 'mailId', 'contactNumber', 'department', 
          'year', 'track', 'description'
        ]) &&
        request.resource.data.name is string &&
        request.resource.data.mailId is string &&
        request.resource.data.contactNumber is string &&
        request.resource.data.department is string &&
        request.resource.data.year is string &&
        request.resource.data.track is string &&
        request.resource.data.description is string;
      }
      
      // Allow public reads (needed for duplicate checks) and admin reads
      allow read: if true || isAdmin();
      // Allow public creates with valid data
      allow create: if isValidData();
      // Allow admin to update (add remarks, checked status)
      allow update: if isAdmin();
      // Allow admin to delete if needed
      allow delete: if isAdmin();
    }
  }
}
```
**Important:** Update the admin email list in both the Firestore rules and your `.env.local` file to match.

## Running Locally
Install deps and start dev server:
```
npm install
npm run dev
```
Open http://localhost:3000/login and sign in with an authorized Google account.

## Adding Applications
Ensure your primary site writes documents to `member_applications` with fields like:
```
{
  name: string,
  mailId: string,
  contactNumber: string,
  department: string,
  year: string,
  track: string,
  description: string,
  remark?: string,        // added by admin
  checked?: boolean,      // added by admin
  eligibility?: 'eligible' | 'not_eligible' // added by admin
}
```

## Application Detail Page
Visit `/applications/{id}` (click applicant name) to view full submission:
- Basic info & submission timestamp
- Links: GitHub, LinkedIn, Resume
- Description
- Admin controls: eligibility, checked toggle, remark
All edits persist immediately to Firestore.

## Theming
This admin panel reuses the brand palette (deep navy #17193F, accent cyan #88D0D1) and glassy gradient aesthetics from the main front-end. Components use translucent panels (`bg-white/5` + `backdrop-blur-md`) and glow shadows (`shadow-brand-glow`) for consistency.

## Next Steps / Improvements
- Pagination / filtering
- Search by name/email
- Firestore custom claims instead of email allowlist
- Audit log for changes
