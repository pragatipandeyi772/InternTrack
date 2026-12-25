# Manual API test examples

Use Postman or curl after starting the backend and connecting MongoDB.

Health:
`GET http://localhost:5000/api/health`

Create:
`POST http://localhost:5000/api/applications`
JSON body:
```json
{
  "company": "Frigga Cloud",
  "role": "Software Developer Intern",
  "location": "Remote",
  "status": "Applied",
  "appliedDate": "2026-12-24",
  "jobUrl": "https://example.com/jobs/intern",
  "notes": "Technical assessment received"
}
```

List: `GET http://localhost:5000/api/applications`
Search: `GET http://localhost:5000/api/applications?search=Frigga`
Filter: `GET http://localhost:5000/api/applications?status=Applied`
Stats: `GET http://localhost:5000/api/applications/stats`

For update and delete, replace `:id` with the `_id` returned by create/list.
