"""The name (2.4.6). Tim, 25 Dec 2026: "we are calling it The Bridge now not saracen bridge so lets make that change everywhere".

Jon's own documents, workbook and databases keep the words they were written with. This puts the new name on what the
Studio shows, says or writes from them. It is never run over a member's own film, script or company names, and it leaves
other companies' names (Saracen Bridge Films, Saracen Bridge Ltd) and web and email addresses alone."""
from __future__ import annotations

import re

NAME = "The Bridge"
_OLD = re.compile(r"\b(?:[Tt]he )?Saracen Bridge(?: Analytics| Studio)?\b(?! (?:Films|Ltd|Limited)\b)")
_CAPS = re.compile(r"\b(?:THE )?SARACEN BRIDGE(?: ANALYTICS| STUDIO)?\b")


def clean(text):
    if not isinstance(text, str) or "aracen" not in text.lower():
        return text
    return _CAPS.sub(NAME.upper(), _OLD.sub(NAME, text))
