"""Collect every interview question + answer on the site into js/questions-index.js.

Run from the repo root after editing pages:   python tools/build_questions.py
The home page (index.html) uses this file for flashcards, mock interviews and the
code-from-memory drill. It works from file:// too, because it is a plain <script>.
"""
import json
import os
import re
import subprocess
import sys

from bs4 import BeautifulSoup, NavigableString

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "js", "questions-index.js")

SKIP_PAGES = {"index.html", "compiler.html", "backend.html", "frontend.html", "last-minute-grill.html"}
PROGRAM_PAGES = {"ArrayPrograms.html", "Stringprograms.html", "numberprograms.html",
                 "java8programs.html", "topicwiseprogram.html"}
SKIP_HEADINGS = re.compile(r"^(related course|.*preparation questions|core tracks|coding & deep dives|playbook)$", re.I)
CONTAINERS = ["t-practice-item", "interview-q-card", "interview-section-card", "sql-level-item"]
BLOCK = {"p", "div", "li", "tr", "ul", "ol", "table", "h4", "h5", "h6", "blockquote", "section"}
MAX_ANSWER = 2200
NOT_COMPANIES = {"All"}                      # grill tags that are labels, not companies
COMPANY_NAMES = {"Sage": "Sage Intacct"}      # tag -> display name


def is_question_heading(tag):
    return tag.name == "h3" or (tag.name == "h4" and "t-practice-item-title" in (tag.get("class") or []))


def container_for(h):
    for anc in h.parents:
        if anc.name in ("main", "body", "section"):
            break
        classes = anc.get("class") or []
        if any(c in classes for c in CONTAINERS) or (anc.name == "div" and "col-12" in classes):
            if len([t for t in anc.find_all(["h3", "h4"]) if is_question_heading(t)]) == 1:
                return anc
    return None


def dedent_code(code):
    """Pages often indent lines 2..n with the HTML's own indentation; remove the common part."""
    lines = code.replace("\t", "    ").split("\n")
    rest = [l for l in lines[1:] if l.strip()]
    if not rest:
        return code
    common = min(len(l) - len(l.lstrip(" ")) for l in rest)
    first_ind = len(lines[0]) - len(lines[0].lstrip(" "))
    if first_ind < common:  # first line sits at column 0, the others share extra indent
        # keep the block's own nesting: the smallest indent among lines 2..n becomes 0,
        # except that lines nested inside the first line's block should keep one level
        lines = [lines[0]] + [l[common:] if l.strip() else "" for l in lines[1:]]
        # re-indent: if the first line opens a block, its body should be indented 4
        if lines[0].rstrip().endswith("{"):
            body_end = len(lines)
            lines = [lines[0]] + ["    " + l if l.strip() and i < body_end - 1 else l for i, l in enumerate(lines[1:], 1)]
    else:
        lines = [l[common:] if l.strip() else "" for l in lines]
    return "\n".join(lines).strip("\n")


def to_text(node):
    """Readable text: code blocks kept as ``` fences, blocks on their own lines."""
    node = BeautifulSoup(str(node), "html.parser")
    for junk in node.select("button, script, style, .t-practice-badge, .q-sec-badge, .q-num-pill, .advance-tag, .t-tag-mini"):
        junk.decompose()
    for pre in node.find_all("pre"):
        pre.replace_with(NavigableString("\n```\n" + dedent_code(pre.get_text().strip("\n")) + "\n```\n"))
    for br in node.find_all("br"):
        br.replace_with(NavigableString("\n"))
    for li in node.find_all("li"):
        li.insert(0, NavigableString("• "))
    for td in node.find_all(["td", "th"]):
        td.append(NavigableString(" | "))
    for tag in node.find_all(BLOCK):
        tag.append(NavigableString("\n"))
    raw = node.get_text("")
    out, in_code = [], False
    for line in raw.split("\n"):
        if line.strip() == "```":
            in_code = not in_code
            out.append("```")
            continue
        if in_code:
            out.append(line.rstrip())
        else:
            line = re.sub(r"\s+", " ", line).strip().rstrip("|").strip()
            if line:
                out.append(line)
    text = "\n".join(out)
    text = re.sub(r"\n{3,}", "\n\n", text).strip()
    if len(text) > MAX_ANSWER:
        cut = text[:MAX_ANSWER]
        if cut.count("```") % 2:
            cut += "\n```"
        text = cut + "\n…"
    return text


def page_topic(soup, name):
    h1 = soup.select_one("h1.t-topic-h1") or soup.select_one("h1")
    if h1:
        return re.sub(r"\s*\.$", "", h1.get_text(" ", strip=True)).strip()
    return name.replace(".html", "")


def from_html_page(name):
    with open(os.path.join(ROOT, name), encoding="utf-8") as f:
        soup = BeautifulSoup(f.read(), "html.parser")
    topic = page_topic(soup, name)
    main = soup.find("main") or soup.body
    for junk in main.select("header, footer, nav, .t-practice-header, .level-badge, .t-topic-hero-card"):
        junk.decompose()
    items, seen = [], set()
    for h in main.find_all(is_question_heading):
        if name == "personal-interview.html" and "q-heading" not in (h.get("class") or []):
            continue  # that page also has tool and section headings
        q = re.sub(r"\s+", " ", h.get_text(" ", strip=True))
        if len(q) < 4 or SKIP_HEADINGS.match(q) or q.lower() in seen:
            continue
        box = container_for(h)
        if box is not None:
            h_copy = BeautifulSoup(str(box), "html.parser")
            for hh in h_copy.find_all(is_question_heading):
                hh.decompose()
            a = to_text(h_copy)
        else:  # fallback: siblings until the next question heading
            parts = []
            for sib in h.next_siblings:
                if getattr(sib, "name", None) and (is_question_heading(sib) or sib.find(is_question_heading)):
                    break
                parts.append(str(sib))
            a = to_text(BeautifulSoup("".join(parts), "html.parser"))
        if len(a) < 15:
            continue
        seen.add(q.lower())
        items.append({"q": q, "a": a, "page": name, "topic": topic,
                      "code": name in PROGRAM_PAGES and "```" in a})
    return items


def from_grill():
    """Last Minute Grill keeps its data in a <script>; read it with Node."""
    path = os.path.join(ROOT, "last-minute-grill.html")
    with open(path, encoding="utf-8") as f:
        html = f.read()
    m = re.search(r"var LMG = \{\};(.*?)\n\]\;\s*\n\s*</script>|var LMG = \{\};(.*?LMG\.code = \[.*?\n\];)", html, re.S)
    if not m:
        print("warning: LMG data not found in last-minute-grill.html", file=sys.stderr)
        return [], [], []
    data_js = "var LMG = {};" + (m.group(2) or m.group(1) + "\n];")
    js = data_js + "\nprocess.stdout.write(JSON.stringify(LMG));"
    res = subprocess.run(["node", "-e", js], capture_output=True, text=True, encoding="utf-8")
    if res.returncode != 0:
        print("warning: node failed: " + res.stderr[:400], file=sys.stderr)
        return [], [], []
    lmg = json.loads(res.stdout)
    qa = []
    for groups in lmg.get("groups", {}).values():
        for g in groups:
            for it in g.get("items", []):
                a = to_text(BeautifulSoup(it[1], "html.parser"))
                qa.append({"q": it[0], "a": a, "page": "last-minute-grill.html",
                           "topic": "Last Minute Grill · " + g.get("title", ""), "code": False})
    for ann in lmg.get("annotations", []):
        if isinstance(ann, list) and len(ann) == 2 and isinstance(ann[1], list):
            for row in ann[1]:
                qa.append({"q": "What does " + row[0] + " do?", "a": row[1], "page": "last-minute-grill.html",
                           "topic": "Last Minute Grill · " + str(ann[0]), "code": False})
    code = [{"title": c["title"], "say": BeautifulSoup(c.get("say", ""), "html.parser").get_text(),
             "code": c["code"], "page": "last-minute-grill.html"} for c in lmg.get("code", [])]

    # Companies: items are tagged "Wipro R2", "KPMG,N-able"... Group by company, keep the round.
    companies = {}

    def tag_company(tags, q, a, kind):
        for tag in str(tags or "").split(","):
            tag = tag.strip()
            if not tag or tag in NOT_COMPANIES:
                continue
            m = re.match(r"^(.*?)\s+(R\d+)$", tag)
            name, rnd = (m.group(1), m.group(2)) if m else (tag, "")
            name = COMPANY_NAMES.get(name, name)
            c = companies.setdefault(name, {"name": name, "rounds": [], "qs": []})
            if rnd and rnd not in c["rounds"]:
                c["rounds"].append(rnd)
            c["qs"].append({"q": q, "a": a, "round": rnd, "kind": kind})

    for groups in lmg.get("groups", {}).values():
        for g in groups:
            for it in g.get("items", []):
                if len(it) > 2:
                    tag_company(it[2], it[0], to_text(BeautifulSoup(it[1], "html.parser")), "qa")
    for c in lmg.get("code", []):
        tag_company(c.get("tags"), "Write: " + c["title"], "```\n" + c["code"] + "\n```", "code")
    comp_list = sorted(companies.values(), key=lambda c: -len(c["qs"]))
    for c in comp_list:
        c["rounds"].sort()
    return qa, code, comp_list


def main():
    qa = []
    for name in sorted(os.listdir(ROOT)):
        if name.endswith(".html") and name not in SKIP_PAGES:
            qa.extend(from_html_page(name))
    grill_qa, grill_code, companies = from_grill()
    qa.extend(grill_qa)

    # Code-from-memory drills: grill programs + program-page questions that have a solution
    drills = list(grill_code)
    for it in qa:
        if it["code"]:
            m = re.search(r"```\n(.*?)\n```", it["a"], re.S)
            if m and len(m.group(1)) > 80:
                drills.append({"title": it["q"], "say": "", "code": m.group(1), "page": it["page"]})

    for it in qa:
        it.pop("code", None)
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("/* Generated by tools/build_questions.py — do not edit by hand. */\n")
        f.write("window.LEARN_QA = " + json.dumps(qa, ensure_ascii=False) + ";\n")
        f.write("window.LEARN_DRILLS = " + json.dumps(drills, ensure_ascii=False) + ";\n")
        f.write("window.LEARN_COMPANIES = " + json.dumps(companies, ensure_ascii=False) + ";\n")
    pages = sorted({i["page"] for i in qa})
    print(f"{len(qa)} questions from {len(pages)} pages, {len(drills)} code drills, "
          f"{len(companies)} companies ({', '.join(c['name'] + ' ' + str(len(c['qs'])) for c in companies)}) "
          f"-> {os.path.relpath(OUT, ROOT)} ({os.path.getsize(OUT)//1024} KB)")


if __name__ == "__main__":
    main()
