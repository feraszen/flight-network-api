# Saved Postman requests

Import `FlightNetwork.SavedRequests.postman_collection.json` with **Postman → Import → Files**. It creates a separate collection named **Flight Network API - Saved Requests**; existing collections are not replaced. The old export in this repository has empty URLs and GET-only placeholders and is left untouched for reference.

The collection saves 46 requests for the currently running midterm API, not Darrell's unpublished final sprint contract:

- `00 - Read-only checks`: lists, by-ID requests, pagination/sorting and four reports. IDs are selected from GET responses; by-ID checks skip empty lists.
- `10 - Create sandbox records`: a temporary city, two airports, an aircraft, passenger and flight; captures their IDs automatically.
- `20 - Update and read sandbox records`: PUT/GET on captured test IDs only.
- `30 - Validation checks`: missing required fields should return 400.
- `40 - Cleanup sandbox records`: deletes only captured test records, in dependency order.

Collection variable `baseUrl` defaults to `http://localhost:8080/api`. No database credentials or API keys are needed. `allowWrites=false` by default: POST, PUT and DELETE are skipped. Never put the IDs of Ahmed, Sara, Omar or the project airports into `test*Id` variables.

To test reads, run folder **00**. To deliberately test CRUD against an isolated LOCAL database, set the COLLECTION variable `allowWrites=true`, then run folders 10, 20, 30 and 40 in order. Successful cleanup clears test IDs. Creation skips a test record whose captured ID is already present, preventing accidental duplicate sends. Keep collection variables; if tests fail part-way, inspect them before retrying. Restore `allowWrites=false` afterwards. These are test records, not the project's demonstration itinerary.

Read-only command-line verification:

```bash
npm exec --yes --package=newman@6.2.3 -- newman run docs/postman/FlightNetwork.SavedRequests.postman_collection.json --folder "00 - Read-only checks"
```

Local verification on 2026-12-02: 18 HTTP requests and 36 assertions passed; the flight-by-ID request was skipped because the flight list was empty. No POST/PUT/DELETE requests were executed. CRUD/validation/cleanup templates are prepared, not claimed as live-tested here.

GitHub Actions validates request definitions, JSON bodies, executable scripts, default read-only mode and mutation guards. It also runs the existing Java service tests. This does not substitute for executing the optional CRUD sequence against the real API.

References: [Postman request skipping](https://learning.postman.com/docs/tests-and-scripts/write-scripts/postman-sandbox-reference/pm-execution), [Newman options](https://learning.postman.com/docs/collections/using-newman-cli/newman-options).
