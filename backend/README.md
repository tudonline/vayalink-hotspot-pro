# MzansiLink Hotspot Pro - Backend

FastAPI application for managing Hotspots, Tenants, and Vouchers.

## Setup

1. Create virtual environment:
   ```bash
   python -m venv venv
   .\venv\Scripts\activate
   ```
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Set environment variables in `.env` (copy defaults from `app/core/config.py`).

## Running

```bash
uvicorn app.main:app --reload
```

## Testing

```bash
pytest
```

## Migrations

```bash
alembic upgrade head
```
