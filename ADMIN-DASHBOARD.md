# Admin dashboard and account support

## Admin access
The Admin dashboard is available at `/admin`. The frontend checks `GET /api/admin/me` to show the navigation item, while every `/api/admin` endpoint independently enforces `requireAuth` and `requireAdmin`. New accounts default to `role: "user"`; never accept a role from public registration or profile updates.

## Admin features
- Overview metrics and recent user/task activity.
- Searchable, paginated user list with suspend/reactivate controls.
- Click a username to view account details, active todos, deleted todos and recent support reports.
- Global active Todo search/filtering and permanent deletion.
- Deleted Todos list showing the owner and deletion date; Admin can permanently delete an item.
- Reports & Support queue with status updates and an Admin reply visible in the user's Account Settings.
- Permanent deletion of regular user accounts and their sessions, todos and reports. Admin accounts are protected from deletion/suspension through the Admin user-management actions.

## User features
- Submit Bug Report, Account Issue, Todo Issue, Feature Request or Other from Account Settings.
- Review report status and Admin replies.
- Soft-delete a Todo: it disappears from the user's list but remains visible to Admin in Deleted Todos until permanently removed.
- Permanently delete the user's own account after confirming the current password. This removes the user's sessions, todos and reports.

## Three-device session limit
A user can have up to three active sessions. A fourth login attempt is rejected with a device-limit message and a one-time, five-minute confirmation token. The user can choose **Log out all other devices & sign in here**; that action revokes the previous sessions and signs in on the current device. Account Settings also lists signed-in devices and provides **Log out all other devices**, which preserves the current session. Device names are inferred from the browser User-Agent and are approximate labels, not unique hardware identities.

## Password recovery
A user can use the recovery phone flow (username followed by the saved phone number) or a recovery code. Recovery codes are validated server-side and consumed on successful reset. Password reset revokes all active sessions. Phone-number matching does not prove phone ownership because no OTP is used.

## Audit logs and exports
No persistent audit-log collection or CSV/export feature is included, as requested.

## Environment and rollout
Keep `backend/.env` and `frontend/.env` local and out of Git. Required backend variables include `MONGODB_URI`, `JWT_SECRET` and `CLIENT_ORIGIN`; frontend uses `VITE_API_URL`. Back up MongoDB and verify on a staging deployment before production. Existing Todo documents without `isDeleted` are treated as active by queries; no migration is required for that field.

## Run locally
From the project root:

```bash
npm install
npm run dev
```

Sign in with the Admin account and open `/admin` or choose Admin dashboard from the account menu.
