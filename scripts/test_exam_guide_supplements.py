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
if __name__ == "__main__":
    test_common_sections_on_every_exam_page(); test_overview_has_19_to_21(); print("ok")
