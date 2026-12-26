#!/usr/bin/env python3
"""Adds a 'Handbooks' panel at the top of the diet, fitness and rehabilitation chapter linking the owner's four
handbooks (upload 24 Dec 2026). Idempotent marker block; no other byte changes. Run after build-lifestyle-guide.py."""
import pathlib
F = pathlib.Path(__file__).resolve().parent.parent / 'public/chat-guides/lifestyle-diet-exercise.html'
S, E = '<!-- diet-handbooks:start -->', '<!-- diet-handbooks:end -->'
LINKS = [
 ('nutrition-rehabilitation-handbook', 'Therapeutic nutrition, fitness and rehabilitation – quick handbook', '56 one-screen diet summaries (indication, food prescription, precautions), exercise and rehabilitation prescriptions including vestibular and jaw-joint programmes, monitoring and references.'),
 ('therapeutic-diets-volume-1', 'Therapeutic Diets Handbook, Volume 1', 'Core dietary patterns and weight management: DASH, Mediterranean, low-carbohydrate and others, each with mechanisms, food tables, South Asian adaptation, example menus and monitoring.'),
 ('therapeutic-diets-volume-2', 'Therapeutic Diets Handbook, Volume 2', 'Disease-specific nutrition: kidney, gut, liver and gallbladder, gout, pregnancy and children, cancer and malnutrition, swallowing difficulty and nutrition support.'),
 ('therapeutic-diets-volume-2a', 'Therapeutic Diets Handbook, Volume 2A', 'Practical protocols: the prescribing workflow, how to read nutrient targets, seven-day menu frameworks, recipes and monitoring tools.'),
 ('therapeutic-diets-booklet', 'Comprehensive Therapeutic Diets Booklet', 'Complete supplied article, tables and illustrations.'),
 ('therapeutic-diets-clinical-guide', 'Therapeutic Diets Clinical Guide', 'Complete clinical guide with all supplied illustrations.'),
 ('therapeutic-diets-expanded-article', 'Expanded Therapeutic Diets Article', 'Complete expanded article and illustrations.'),
 ('therapeutic-diets-illustrated-article', 'Illustrated Therapeutic Diets Article', 'Complete illustrated article.'),
 ('lifestyle-complete-upload', 'Diet, Fitness, Mindfulness and Rehabilitation — full supplied chapter', 'Complete text supplement alongside the existing illustrated chapter.'),
]
BLOCK = S + '<section style="border:1px solid #1f6b4a55;border-left:5px solid #1f6b4a;border-radius:8px;padding:.7rem 1rem;margin:.8rem 0;background:#f4f7f5"><h3 style="margin:.1rem 0 .4rem">Handbooks that go with this chapter</h3><ul>' + ''.join(f'<li><a href="/guide/{s}"><b>{t}</b></a> – {d}</li>' for s, t, d in LINKS) + '</ul></section>' + E
s = F.read_text(encoding='utf-8')
if S in s: s = s[:s.index(S)] + s[s.index(E) + len(E):]
i = s.index('<h2'); F.write_text(s[:i] + BLOCK + s[i:], encoding='utf-8'); print('written at', i)
