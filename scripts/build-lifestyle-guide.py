"""Rebuild the complete owner lifestyle PDF, including every mapped picture.
Uses the shared PDF extractor and lossless plate/layout repair; never abridges.
"""
import subprocess
import sys

subprocess.run([sys.executable, "scripts/build-pdf-chapter.py",
    "drafts/chat-extracts/raw/Therapeutic_Health_Chapter.pdf",
    "lifestyle-diet-exercise", "GP Atlas – Therapeutic Diets"], check=True)
