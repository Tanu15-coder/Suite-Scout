import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent / "scripts"))
from build_data import TYPES, VERSIONS, applies_to, case_gaps, json_type, topic_gaps


def versions(compatibility):
    return [v for v in VERSIONS if applies_to(compatibility, v)]


class Compatibility(unittest.TestCase):
    def test_examples_from_the_suite_readme(self):
        self.assertEqual(versions(None), VERSIONS)
        self.assertEqual(versions("7"), [7, 2019, 2020, 9999])
        self.assertEqual(versions("<=2019"), [3, 4, 6, 7, 2019])
        self.assertEqual(versions("6,<=2019"), [6, 7, 2019])
        self.assertEqual(versions("=2020"), [2020])
        self.assertEqual(versions("=3,7,<=2020"), [3, 7, 2019, 2020])
        self.assertEqual(versions("<=3,7"), [3, 7, 2019, 2020, 9999])


class Types(unittest.TestCase):
    def test_booleans_are_not_numbers(self):
        self.assertEqual(json_type(True), "boolean")

    def test_whole_and_decimal_numbers_share_a_type(self):
        self.assertEqual(json_type(1.0), "number")
        self.assertEqual(json_type(1), "number")


class Gaps(unittest.TestCase):
    def case(self, schema, *results):
        return {"schema": schema, "tests": [{"description": "a clear name", "valid": r} for r in results]}

    def test_one_sided_case_is_reported(self):
        self.assertEqual(case_gaps("minimum", self.case({"minimum": 1}, True))[0]["kind"], "one-sided")

    def test_schemas_with_one_possible_answer_are_skipped(self):
        self.assertEqual(case_gaps("allOf", self.case(False, False)), [])
        self.assertEqual(case_gaps("allOf", self.case({}, True)), [])

    def test_balanced_case_has_no_gap(self):
        self.assertEqual(case_gaps("minimum", self.case({"minimum": 1}, True, False)), [])

    def test_missing_zero_limit_is_reported(self):
        counts = dict.fromkeys(TYPES, 1)
        self.assertEqual(topic_gaps("maxLength", counts, [{"schema": {"maxLength": 2}}])[0]["kind"], "zero-limit")
        self.assertEqual(topic_gaps("maxLength", counts, [{"schema": {"maxLength": 0}}]), [])


if __name__ == "__main__":
    unittest.main()
