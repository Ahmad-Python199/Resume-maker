"""
PDF generation service.

For production use, this generates a clean HTML representation of the resume
that can be printed to PDF using the browser's built-in print functionality.
This approach avoids heavy server-side PDF dependencies while producing
professional, ATS-friendly output.
"""

from typing import Dict, Any


def generate_resume_html(sections: Dict[str, Any]) -> str:
    """
    Generate a clean, printable HTML resume from structured sections.
    """
    personal = sections.get("personal_info", {})
    summary = sections.get("professional_summary", "")
    skills = sections.get("skills", {})
    experience = sections.get("experience", [])
    projects = sections.get("projects", [])
    education = sections.get("education", [])
    certifications = sections.get("certifications", [])

    name = personal.get("full_name", "Your Name")
    email = personal.get("email", "")
    phone = personal.get("phone", "")
    location = personal.get("location", "")
    linkedin = personal.get("linkedin", "")
    github = personal.get("github", "")

    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>{name} - Resume</title>
<style>
  body {{ font-family: 'Arial', sans-serif; font-size: 11pt; color: #222; margin: 0; padding: 20px 40px; }}
  h1 {{ font-size: 22pt; margin: 0 0 4px 0; color: #1a1a2e; }}
  .contact {{ font-size: 9pt; color: #555; margin-bottom: 14px; }}
  h2 {{ font-size: 12pt; text-transform: uppercase; border-bottom: 1.5px solid #333; padding-bottom: 2px; margin: 14px 0 6px 0; }}
  .entry {{ margin-bottom: 10px; }}
  .entry-header {{ display: flex; justify-content: space-between; }}
  .entry-title {{ font-weight: bold; }}
  .entry-sub {{ color: #555; font-size: 10pt; }}
  ul {{ margin: 4px 0 0 18px; padding: 0; }}
  li {{ margin-bottom: 2px; }}
  .skills-grid {{ display: flex; gap: 16px; flex-wrap: wrap; }}
  .skill-chip {{ background: #f0f0f0; padding: 2px 10px; border-radius: 3px; font-size: 10pt; }}
  @media print {{ body {{ padding: 10px 30px; }} }}
</style>
</head>
<body>
<h1>{name}</h1>
<div class="contact">
  {email}{' | ' + phone if phone else ''}{' | ' + location if location else ''}{' | ' + linkedin if linkedin else ''}{' | ' + github if github else ''}
</div>
"""

    if summary:
        html += f'<h2>Professional Summary</h2><p>{summary}</p>\n'

    if skills:
        html += '<h2>Skills</h2><div class="skills-grid">\n'
        all_skills = []
        if isinstance(skills, dict):
            for v in skills.values():
                if isinstance(v, list):
                    all_skills.extend(v)
        elif isinstance(skills, list):
            all_skills = skills
        for s in all_skills:
            html += f'<span class="skill-chip">{s}</span>\n'
        html += '</div>\n'

    if experience:
        html += '<h2>Experience</h2>\n'
        for exp in experience:
            html += f'''<div class="entry">
  <div class="entry-header">
    <span class="entry-title">{exp.get("title","")}</span>
    <span class="entry-sub">{exp.get("start_date","")} – {exp.get("end_date","Present")}</span>
  </div>
  <div class="entry-sub">{exp.get("company","")}{", " + exp.get("location","") if exp.get("location") else ""}</div>
  <ul>{"".join(f"<li>{b}</li>" for b in exp.get("bullets",[]))}</ul>
</div>\n'''

    if projects:
        html += '<h2>Projects</h2>\n'
        for proj in projects:
            html += f'''<div class="entry">
  <div class="entry-header">
    <span class="entry-title">{proj.get("name","")}</span>
    <span class="entry-sub">{proj.get("tech_stack","")}</span>
  </div>
  <p style="margin:4px 0">{proj.get("description","")}</p>
</div>\n'''

    if education:
        html += '<h2>Education</h2>\n'
        for edu in education:
            html += f'''<div class="entry">
  <div class="entry-header">
    <span class="entry-title">{edu.get("degree","")}</span>
    <span class="entry-sub">{edu.get("graduation_year","")}</span>
  </div>
  <div class="entry-sub">{edu.get("institution","")}</div>
</div>\n'''

    if certifications:
        html += '<h2>Certifications</h2><ul>\n'
        for cert in certifications:
            html += f'<li><strong>{cert.get("name","")}</strong>{" – " + cert.get("issuer","") if cert.get("issuer") else ""}{" (" + cert.get("year","") + ")" if cert.get("year") else ""}</li>\n'
        html += '</ul>\n'

    html += '</body></html>'
    return html
