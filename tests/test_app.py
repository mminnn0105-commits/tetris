import sys
from pathlib import Path

from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from main import app

client = TestClient(app)


def test_home_serves_single_page_game():
    response = client.get("/")
    assert response.status_code == 200
    assert "TETRIS" in response.text
    assert 'id="gameCanvas"' in response.text


def test_game_has_srs_and_controls():
    response = client.get("/")
    html = response.text
    assert "SRS" in html
    assert "localStorage" in html
    assert "AudioContext" in html
    assert '"T", "S", "Z", "J", "L"' in html
