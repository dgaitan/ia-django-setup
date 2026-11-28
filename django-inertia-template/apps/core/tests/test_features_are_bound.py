"""Guard for the spec-driven workflow: every .feature must be executed by a test module."""

from pathlib import Path

import pytest

APPS_DIR = Path(__file__).resolve().parents[2]
FEATURES = sorted(APPS_DIR.glob("*/features/*.feature"))


def test_there_are_features() -> None:
    assert FEATURES, "Expected at least one .feature file under apps/*/features/"


@pytest.mark.parametrize("feature", FEATURES, ids=lambda p: f"{p.parent.parent.name}/{p.name}")
def test_feature_is_bound_to_a_test_module(feature: Path) -> None:
    tests_dir = feature.parent.parent / "tests"
    bound = any(
        f"features/{feature.name}" in module.read_text(encoding="utf-8")
        for module in tests_dir.glob("test_*.py")
    )
    assert bound, (
        f"{feature} is not referenced by any scenarios(...) call in {tests_dir}. "
        "A .feature without step definitions is an unverified spec."
    )
