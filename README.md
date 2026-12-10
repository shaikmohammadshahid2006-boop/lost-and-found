<div align="center">

## Lost And Found WebApp

</div>

### About the Project
A public community Lost and Found web application where users can create verified accounts, report lost items, post found items with photos, browse unclaimed items by category, and claim their belongings.

### Features
- **Public Authentication (Supabase Auth):** Email + password sign up with email verification, sign in, password reset, and JWT-verified API requests.
- **Report Lost Item:** Submit lost item details and optional photo to help the community identify missing belongings.
- **Report Found Item:** Submit found item details and photos stored in Supabase Storage.
- **Items Gallery & Claiming:** Browse unclaimed found items by category, view item details, and submit a claim to move the item to `collected_items`.
- **Help Us Find & Feedback:** Browse reported lost items and submit feedback.

### Tech Stack
- **Frontend:** React, React Router, Material UI, Axios, `@supabase/supabase-js`
- **Backend:** Express (`Node.js`), Multer, `@supabase/supabase-js`
- **Database & Storage:** Supabase (PostgreSQL with Row Level Security & Supabase Storage)
