"""CORS preflight + /api/profile round-trip regression tests.

Guards two shipped bugs: PUT/DELETE missing from CORS allow_methods
(cloud sync silently failed cross-origin) and no coverage of the profile
endpoint at all.
"""

from __future__ import annotations

from typing import Any
from unittest.mock import patch

from fastapi.testclient import TestClient

from app.api import profile as profile_api
from app.auth import CurrentUser, get_current_user
from app.config import settings
from app.main import app

client = TestClient(app)
app.dependency_overrides[get_current_user] = lambda: CurrentUser(
    user_id="user-1", email="test@finpath.local", role="authenticated"
)


def test_preflight_allows_put_and_delete() -> None:
    origin = settings.cors_origins[0]
    res = client.options(
        "/api/profile",
        headers={
            "Origin": origin,
            "Access-Control-Request-Method": "PUT",
            "Access-Control-Request-Headers": "authorization,content-type",
        },
    )
    assert res.status_code == 200
    allowed = res.headers.get("access-control-allow-methods", "")
    for method in ("GET", "POST", "PUT", "DELETE", "PATCH"):
        assert method in allowed, f"{method} missing from CORS allow-methods: {allowed}"
    assert res.headers.get("access-control-allow-origin") == origin


def test_profile_put_get_roundtrip() -> None:
    store: dict[str, Any] = {}

    async def fake_get(access_token: str | None, user_id: str) -> dict[str, Any] | None:
        return store.get("row")

    async def fake_upsert(
        access_token: str | None,
        user_id: str,
        data: dict[str, Any],
        storage_mode: str,
        schema_version: int,
    ) -> dict[str, Any]:
        store["row"] = {
            "user_id": user_id,
            "data": data,
            "storage_mode": storage_mode,
            "schema_version": schema_version,
            "updated_at": "2026-12-19T00:00:00Z",
        }
        return store["row"]

    with (
        patch.object(profile_api, "get_profile", side_effect=fake_get),
        patch.object(profile_api, "upsert_profile", side_effect=fake_upsert),
    ):
        put = client.put(
            "/api/profile",
            json={"data": {"lastUpdated": 1000.0, "goals": 3}, "storage_mode": "cloud"},
        )
        assert put.status_code == 200

        got = client.get("/api/profile")
        assert got.status_code == 200
        assert got.json()["data"] == {"lastUpdated": 1000.0, "goals": 3}


def test_profile_put_conflict_when_remote_newer() -> None:
    store: dict[str, Any] = {
        "row": {"user_id": "user-1", "data": {"lastUpdated": 2000.0}, "storage_mode": "cloud"}
    }

    async def fake_get(access_token: str | None, user_id: str) -> dict[str, Any] | None:
        return store.get("row")

    async def fake_upsert(*args: Any, **kwargs: Any) -> dict[str, Any]:  # pragma: no cover
        raise AssertionError("upsert must not run on 409")

    with (
        patch.object(profile_api, "get_profile", side_effect=fake_get),
        patch.object(profile_api, "upsert_profile", side_effect=fake_upsert),
    ):
        res = client.put(
            "/api/profile",
            json={"data": {"lastUpdated": 1000.0}, "storage_mode": "cloud"},
        )
    assert res.status_code == 409
