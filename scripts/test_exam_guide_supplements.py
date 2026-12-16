import pathlib
D = pathlib.Path(__file__).resolve().parent.parent / "public/chat-guides"
IDS = "amc plab2 nac mccqe nzrex mrcgp fracgp facrrm frnzcgp ccfp mrcgp-int malaysia singapore usmle pesci".split()
def test_common_sections_on_every_exam_page():
    for i in IDS:
        t = (D / f"exam-guide-{i}.html").read_text()
        assert "Master syllabus of undifferentiated presenting complaints" in t and "Unusual conditions that should not be omitted" in t, i
        assert t.count("<!--SUPP-->") == 1, i
def test_overview_has_19_to_21():
    t = (D / "exam-guide-overview.html").read_text()
    for h in ("Examination difficulty and case-generation rules", "Proposed comprehensive international examination bank", "Essential national clinical references"): assert h in t
def test_specs_on_overview_and_individual_guides():
    from exam_specs import SPECS
    overview = (D / "exam-guide-overview.html").read_text()
    for id_, (title, rows, _) in SPECS.items():
        import html
        page = (D / f"exam-guide-{id_}.html").read_text()
        assert page.count("<!--SPECS-->") == 1, id_
        for row in rows:
            for value in row:
                assert html.escape(value) in page and html.escape(value) in overview, (id_, value)
    assert "4 additional rest stations" in overview
    assert "2–4 rest stations" in overview
    assert "70 individual questions" in overview
    assert "160 questions (from October 2025)" in overview
    assert "230 questions: 2 sections of 115" in overview

if __name__ == "__main__":
    test_common_sections_on_every_exam_page(); test_overview_has_19_to_21(); test_specs_on_overview_and_individual_guides(); print("ok")
