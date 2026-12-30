# Race Doctor

The public game records race starts, finishes, restarts, exits, timeouts and browser errors. It also records aggregate rough frame-rate samples and recovery counts. Offline builds and preview domains skip reporting. The reporter records no account names, IP addresses, URLs, or stack traces.

The Vercel ingestion function validates the shape and size of each event and stores it in a private Blob store. Clients can still submit fabricated telemetry, so reports indicate signals to investigate. A start missing its finish gets a one-hour grace period before it counts as an incomplete play.

The GitHub Actions workflow checks every 15 minutes when Actions schedules it. It adds one Markdown file per batch of 50 starts. Browser errors can create GitHub issues on the next run, even while a batch is incomplete. Issues are grouped by course and error category. Set up GitHub notifications for this repo to receive them.

Set `BLOB_READ_WRITE_TOKEN` for the production Vercel project and as a GitHub Actions secret for the same private Blob store. The workflow uses the repository's Actions token to commit reports and create issues. Use **Actions → Race Doctor → Run workflow** for an immediate check. Never commit the storage token.

Race Doctor does not record game footage. Abandoned browser tabs, network failures, and hard crashes can leave a start without an outcome.
