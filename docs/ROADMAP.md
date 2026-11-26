# Roadmap

A flexible eight-week target. Features move when understanding or complexity needs it;
essential functionality takes priority over forcing the AWS phase in.

| Week | Learning focus | Target outcome |
|---|---|---|
| 1 | React Native vs web, Expo, Flexbox, Expo Router, NativeWind | Expo app, design tokens and fonts, core primitives (Screen, Card, Row, Chip, Stat, MerchantAvatar), tab navigation with scan action, Home on local seed data |
| 2 | Composition, lists, forms, charts, client state | Receipts library and filters, receipt/merchant/product/category details, Analytics charts, Shopping lists, Assistant UI (mock), dark mode, Jest + RNTL tests |
| 3 | FastAPI, Pydantic, SQLAlchemy, Alembic, Postgres, JWT | Docker Compose, schema and migrations, Supabase auth, receipt/merchant/product APIs, generated TypeScript client, TanStack Query |
| 4 | Camera, permissions, image processing, OCR, structured LLM output | Capture and import, preprocessing, on-device OCR (dev build), backend extraction, review and correction, merchant and product resolution, duplicate detection, private image storage |
| 5 | SQL aggregation, indexing, time series, statistics | Backend analytics endpoints, purchase frequency and median intervals, price history, budgets, explainable restock scoring |
| 6 | Embeddings, pgvector, full-text search, hybrid retrieval, ranking | Ingestion jobs, keyword + vector search with rank fusion, metadata filtering, source attribution, retrieval evaluation |
| 7 | Tool calling, context construction, grounded generation | Typed assistant tools, conversation context, streaming, grounded shopping lists with budget validation, AI accuracy evaluation |
| 8 | Performance, offline sync, security, CI/CD, Docker, Terraform, AWS | Offline queue, accessibility, integration and E2E tests, GitHub Actions, EAS builds, device testing, containerized backend, Terraform plan (paid AWS resources only with approval) |

Detailed status lives in `docs/PROGRESS.md`.
