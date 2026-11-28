from django.test import Client
from django.urls import reverse


def test_home_renders_inertia_component(inertia_client: Client) -> None:
    response = inertia_client.get(reverse("home"))

    assert response.status_code == 200
    page = response.json()
    assert page["component"] == "Home"
    assert page["props"]["app_name"] == "Project"


def test_home_first_visit_renders_html_shell() -> None:
    response = Client().get(reverse("home"))

    assert response.status_code == 200
    assert b'data-page="app"' in response.content
    assert b'<div id="app">' in response.content


def test_shared_auth_is_none_for_anonymous(inertia_client: Client) -> None:
    page = inertia_client.get(reverse("home")).json()

    assert page["props"]["auth"] == {"user": None}


def test_shared_auth_exposes_only_id_and_username(auth_client: Client) -> None:
    page = auth_client.get(reverse("home")).json()

    assert set(page["props"]["auth"]["user"]) == {"id", "username"}
    assert page["props"]["auth"]["user"]["username"] == "ana"


def test_health_endpoint_returns_ok(client: Client) -> None:
    response = client.get(reverse("health"))

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
