# DarshanEase

React + Vite frontend, Express API, MongoDB. **Payments are simulated: no money moves.**

## Requirements
Node.js 18 or newer, and MongoDB Community Server 6 or newer (or a MongoDB Atlas connection string).

## Install (PowerShell, from the project folder)
    npm ci
    cd server
    npm ci
    copy .env.example .env
    notepad .env

In `.env` set `JWT_SECRET` (long random text), `ADMIN_EMAIL`, and `ADMIN_PASSWORD` (8+ characters).

## Start MongoDB
If installed as a Windows service (run as Administrator):

    net start MongoDB

Otherwise (keep the window open):

    mkdir C:\data\db
    "C:\Program Files\MongoDB\Server\<version>\bin\mongod.exe" --dbpath C:\data\db

## Backend (terminal 1)
    cd server
    npm run seed
    npm start

`npm run seed` creates the admin. `npm run seed -- --temples` also imports the six temples of the original site.
Without it the site starts with no temples.

## Frontend (terminal 2, project folder)
    npm run dev

Open http://localhost:5173. Admin, organizer and devotee all sign in at /login.
Use separate browsers or private windows to be signed in as several roles at once.

## Testing checklist
1. Sign up as an organizer. Expect "Awaiting admin approval".
2. Log in as admin > Manage Organizers > Approve.
3. Organizer (refresh) > Add Temple with a paid type. It shows as pending.
4. Admin > Manage Temples > Approve. It appears under Explore Temples.
5. Organizer > Manage Darshan: change price or capacity, add a slot time, close a slot for a date.
6. Sign up as a devotee and book. The closed slot is disabled and seats-left is shown.
7. Payment: try "fails", then "succeeds". A ticket with a QR code appears.
8. Refresh, and log in from another browser: the booking is still there.
9. Fill a slot with a second devotee: overbooking is refused.
10. Cancel a paid booking: it shows as refunded (simulated) and the seats return.
11. Book a later slot today, then use Organizer > Manage Bookings > Check in.
12. Leave a booking unpaid past the hold time (Admin > Platform Settings, minimum 5 minutes): it expires.
13. Admin: deactivate a devotee (they lose access), check Payment Records, Reports, CSV export.
14. Change settings (service charge, organizer registration) and confirm the effect.
15. Each role: edit profile, change password, log out, then try /admin (must go to login).
16. Check the pages at phone width, and Download/Print ticket.


## Project Demo Video
Watch the complete demonstration of Darshanease:
https://drive.google.com/file/d/1XfmtLSSvMiB2PD6kFPV3tUB7V9mBKbni/view?usp=sharing
