# Todo API (Express + TypeScript + PostgreSQL)

## Run
```bash
cp .env.example .env     # แก้ DATABASE_URL ให้ตรงกับเครื่อง
npm install
npm run dev              # ตาราง todos จะถูกสร้างอัตโนมัติ (หรือรัน schema.sql เอง)
```

## Endpoints
| Method | Path | Body |
|---|---|---|
| GET | /api/todos | - |
| GET | /api/todos/:id | - |
| POST | /api/todos | `{ "title": "..." }` |
| PUT/PATCH | /api/todos/:id | `{ "title"?: "...", "completed"?: true }` |
| DELETE | /api/todos/:id | - |

Postman collection: `postman/Todo-API.postman_collection.json` (ในโฟลเดอร์ frontend repo หรือคัดลอกมาไว้ที่นี่)
