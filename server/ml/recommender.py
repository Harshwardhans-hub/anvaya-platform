"""
ANVAYA Machine Learning Recommendation Microservice
Implements TF-IDF vectorization and Cosine Similarity matching (Report Section 4.1.1 & Appendix C.3).
Reads JSON from stdin and writes JSON recommendations to stdout.
"""

import sys
import json
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


def _as_list(val):
    if isinstance(val, list):
        return [str(x).strip() for x in val if str(x).strip()]
    if isinstance(val, str) and val.strip():
        return [x.strip() for x in val.split(",") if x.strip()]
    return []


def build_student_text(student):
    skills = " ".join(_as_list(student.get("skills", [])))
    interests = " ".join(_as_list(student.get("interests", [])))
    goals = str(student.get("careerGoals", "") or student.get("career_goals", "") or "")
    branch = str(student.get("branch", "") or "")
    department = str(student.get("department", "") or "")
    bio = str(student.get("bio", "") or "")
    # Repeat high-signal fields slightly to mirror domain importance
    return f"{skills} {skills} {interests} {interests} {goals} {branch} {department} {bio}".strip()


def build_alumni_text(alm):
    skills = " ".join(_as_list(alm.get("skills", [])))
    expertise = " ".join(_as_list(alm.get("expertise", [])))
    company = str(alm.get("company", "") or "")
    designation = str(alm.get("designation", "") or "")
    branch = str(alm.get("branch", "") or "")
    department = str(alm.get("department", "") or "")
    bio = str(alm.get("bio", "") or "")
    return f"{skills} {skills} {expertise} {expertise} {designation} {company} {branch} {department} {bio}".strip()


def build_item_text(item, item_type):
    if item_type == "Job":
        skills = " ".join(_as_list(item.get("skills", [])))
        return f"{item.get('title', '')} {item.get('type', '')} {item.get('company', '')} {item.get('location', '')} {skills} {item.get('description', '')}".strip()
    if item_type == "Event":
        return f"{item.get('title', '')} {item.get('type', '')} {item.get('speakerBio', '')} {item.get('description', '')}".strip()
    if item_type == "Resource":
        tags = " ".join(_as_list(item.get("tags", [])))
        return f"{item.get('title', '')} {item.get('type', '')} {tags} {item.get('description', '')}".strip()
    return ""


def explain_overlap(student, target, item_type="Mentor"):
    reasons = []
    s_skills = {s.lower(): s for s in _as_list(student.get("skills", []))}
    s_interests = {i.lower(): i for i in _as_list(student.get("interests", []))}
    s_goals = str(student.get("careerGoals", "") or "").lower()
    s_branch = str(student.get("branch", "") or "").lower()

    if item_type == "Mentor":
        a_skills = {s.lower(): s for s in _as_list(target.get("skills", []))}
        a_exp = {e.lower(): e for e in _as_list(target.get("expertise", []))}

        shared_skills = [s_skills[k] for k in s_skills if any(k in ak or ak in k for ak in a_skills)]
        if shared_skills:
            reasons.append(f"Shared skills: {', '.join(shared_skills[:4])}")

        shared_domains = [
            s_interests[k]
            for k in s_interests
            if any(k in ae or ae in k or any(w in ae for w in k.split() if len(w) >= 4) for ae in a_exp)
        ]
        if shared_domains:
            reasons.append(f"Domain alignment: {', '.join(shared_domains[:2])}")

        if s_goals:
            goal_hits = [
                a_exp[ae]
                for ae in a_exp
                if any(w in s_goals for w in ae.split() if len(w) >= 4)
            ]
            if goal_hits:
                reasons.append(f"Career goals match: {', '.join(goal_hits[:2])}")

        if s_branch and (
            any(w in str(target.get("designation", "")).lower() for w in s_branch.split() if len(w) >= 4)
            or any(w in str(target.get("branch", "")).lower() for w in s_branch.split() if len(w) >= 4)
            or "software" in str(target.get("designation", "")).lower()
            and "computer" in s_branch
        ):
            reasons.append(
                f"Branch relevance: {student.get('branch')} aligns with {target.get('designation')} at {target.get('company')}"
            )
    else:
        t_text = build_item_text(target, item_type).lower()
        skill_hits = [orig for low, orig in s_skills.items() if low in t_text]
        interest_hits = [orig for low, orig in s_interests.items() if low in t_text]
        if skill_hits:
            reasons.append(f"Matches your skills: {', '.join(skill_hits[:3])}")
        if interest_hits:
            reasons.append(f"Matches your interests: {', '.join(interest_hits[:2])}")

    return reasons


def score_collection(student_text, student_profile, items, item_type="Mentor"):
    if not items or not student_text.strip():
        return [
            {"id": str(it.get("_id")), "raw_score": 0.0, "score": 0, "reasons": []}
            for it in items
        ]

    texts = [
        build_alumni_text(it) if item_type == "Mentor" else build_item_text(it, item_type)
        for it in items
    ]
    non_empty_indices = [i for i, t in enumerate(texts) if t.strip()]
    if not non_empty_indices:
        return [
            {"id": str(it.get("_id")), "raw_score": 0.0, "score": 0, "reasons": []}
            for it in items
        ]

    corpus = [student_text] + [texts[i] for i in non_empty_indices]
    try:
        vectorizer = TfidfVectorizer(stop_words="english", ngram_range=(1, 2))
        tfidf_matrix = vectorizer.fit_transform(corpus)
        sims = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:]).flatten()
    except ValueError:
        sims = np.zeros(len(non_empty_indices))

    sim_map = {idx: float(sims[pos]) for pos, idx in enumerate(non_empty_indices)}

    results = []
    for i, item in enumerate(items):
        raw = sim_map.get(i, 0.0)
        reasons = explain_overlap(student_profile, item, item_type)
        if raw > 0.001:
            # Scale cosine similarity into readable 15-99% match score
            scaled = min(99, max(15, int(round(raw * 140)) + 15))
            if not reasons:
                reasons = [f"TF-IDF cosine similarity match ({round(raw * 100, 1)}% lexical overlap)"]
        else:
            raw = 0.0
            scaled = 0
            reasons = []

        results.append(
            {
                "id": str(item.get("_id")),
                "raw_score": round(raw, 4),
                "score": scaled,
                "reasons": reasons,
            }
        )

    results.sort(key=lambda x: (x["score"], x["raw_score"]), reverse=True)
    return results


def main():
    raw_input = sys.stdin.read().lstrip("\ufeff")
    if not raw_input.strip():
        print(json.dumps({"mentors": [], "jobs": [], "events": [], "resources": []}))
        return

    payload = json.loads(raw_input)
    student = payload.get("student", {})
    student_text = build_student_text(student)

    mentors = score_collection(student_text, student, payload.get("alumni", []), "Mentor")
    jobs = score_collection(student_text, student, payload.get("jobs", []), "Job")
    events = score_collection(student_text, student, payload.get("events", []), "Event")
    resources = score_collection(student_text, student, payload.get("resources", []), "Resource")

    print(
        json.dumps(
            {
                "algorithm": "TF-IDF Vectorization + Cosine Similarity (Scikit-learn)",
                "mentors": mentors,
                "jobs": jobs,
                "events": events,
                "resources": resources,
            }
        )
    )


if __name__ == "__main__":
    main()
