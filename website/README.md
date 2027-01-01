# Website

A TanStack Router single-page app and a Cloudflare Worker that serves its API from a D1 database. See [Populating the Database](../README.md#populating-the-database) and [The Website](../README.md#the-website) in the main README for setup, development, and deployment.

- `src`: the single-page app
- `worker`: the API, `GET /api/days/:date`
- `shared`: types and date helpers used by both
- `migrations`: the D1 schema and station data
