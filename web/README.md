# ClientFlow — Local MVP Demo

This is a **fictional demo only**. It is not a secure production service: no server database,
authentication, email delivery, or multi-tenant isolation is implemented yet. Do not collect
real customers' personal information through this application.

## Run on Windows PowerShell

From the `web` directory (or the folder containing this package.json):

```powershell
npm.cmd install
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
npm.cmd run dev
```

Then visit http://localhost:3001/home-page and http://localhost:3001/dashboard.

> If you are using this as a replacement for an existing `web` folder, keep your own
> `.env` files safe and do not copy an old `paths.d.ts` back into the project.

## End-to-end manual test

1. Open `/home-page` and press **Request a Quote**.
2. Enter **fictional** name, email (`test@example.com`), phone and vehicle details.
3. Select a service, submit, and confirm the success message.
4. Open `/dashboard`. The new inquiry should be visible alongside 12 seeded samples.
5. Change its status to `Contacted`, reload, and verify the change remains.
6. Try the dashboard search and status filter.
7. If the dashboard is already open in another tab, reload it or observe automatic updates.

All records stay in **localStorage in the same browser and origin** under `ClientFlowInquiries`.
To reset the demo, open browser DevTools and remove that key from Application → Local Storage.
If a key exists but contains malformed JSON, the app shows an empty list instead of deleting
or replacing the stored value.

## Files

- `app/home-page/` — customer-facing page and quote form
- `app/dashboard/` — dashboard and editable inquiry table
- `lib/types.ts` — shared inquiry data contract
- `lib/config.ts` — fictional business configuration
- `lib/storage.ts` — localStorage demo implementation

## Notes about the uploaded archive

The supplied ZIP lacked `lib/` despite source files importing from it. This corrected
version includes reconstructed, consistent `lib/` files. Old duplicate components from
`app/common/` and `components/common/` were removed because active routes use their own
canonical counterparts. Tailwind and ESLint configuration have been normalized.
