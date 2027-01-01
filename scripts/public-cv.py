"""Makes the website's CV from the PDF Antoine exports: the CV page only, without the phone number.

The number and its icon are deleted from the drawing instructions, not covered, and the rest of the
sidebar moves up one row. Everything is found by position, so it stops if the layout has changed.
Usage: python scripts/public-cv.py <his.pdf> <out.pdf>      (needs pikepdf)
"""
import re
import subprocess
import sys

import pikepdf
from pikepdf import Operator

ROW = 32  # CSS pixels from one contact row to the next
source, out = sys.argv[1:3]
his = pikepdf.open(source)
page = his.pages[-1]
ops = [(list(args), str(op)) for args, op in pikepdf.parse_content_stream(page)]


def texts(start=0):
    """(first op, last op, x, y) of every piece of text, in CSS pixels on the page."""
    begin = None
    for i, (args, op) in enumerate(ops[start:], start):
        if op == "BT":
            begin = i
        elif op == "Tm":
            x, y = float(args[4]), float(args[5]) - 1123 * (len(his.pages) - 1)
        elif op == "ET":
            yield begin, i, x, y


contact = [t for t in texts() if t[2] == 64 and 320 < t[3] < 540]
main = next(t for t in texts(contact[-1][1] + 1) if t[2] > 253)
assert len(contact) == 7 and contact[1][3] - contact[0][3] == ROW, "the contact list has changed"

# The row is two blocks at the top level: the icon's and the text's.
depth, level = 0, []
for _, op in ops:
    depth += {"q": 1, "Q": -1}.get(op, 0)
    level.append(depth)
end = next(i for i in range(contact[0][1], len(ops)) if level[i] == 0)
text_block = max(i for i in range(contact[0][0]) if level[i] == 0) + 1
icon_block = max(i for i in range(text_block - 1) if level[i] == 0) + 1
last = max(t[1] for t in texts() if t[1] < main[0])
close = next(i for i in range(main[1], len(ops)) if level[i] == 0)
number = next(t for t in texts() if t[2] > 700 and t[3] > 1080)  # "2 / 2"

keep = []
for i, (args, op) in enumerate(ops):
    if icon_block <= i <= end or number[0] <= i <= number[1] or op in ("BDC", "EMC", "BMC"):
        continue
    if i == end + 1:
        keep += [([], Operator("q")), ([1, 0, 0, 1, 0, -ROW * 3.125], Operator("cm"))]
    keep.append((args, Operator(op)))
    if i == last:
        keep.append(([1, 0, 0, 1, 0, ROW], Operator("cm")))
    if i == close:
        keep.append(([], Operator("Q")))

for link in page.Annots:
    x0, y0, x1, y1 = (float(v) for v in link.Rect)
    if x0 < 190:
        link.Rect = [x0, y0 + ROW * 0.75, x1, y1 + ROW * 0.75]
    if "/StructParent" in link:
        del link.StructParent
page.Contents = his.make_stream(pikepdf.unparse_content_stream(keep))
for key in ("/StructParents", "/Tabs"):
    if key in page:
        del page[key]

new = pikepdf.new()
new.pages.append(page)
new.Root.Lang = pikepdf.String("en-NZ")
new.docinfo["/Title"] = "Antoine Rossi, CV"
new.docinfo["/Author"] = "Antoine Rossi"
new.remove_unreferenced_resources()
new.save(out, object_stream_mode=pikepdf.ObjectStreamMode.generate, compress_streams=True, recompress_flate=True)

words = subprocess.run(["pdftotext", "-layout", out, "-"], capture_output=True, text=True, check=True).stdout
assert not re.search(r"\+\s*64|197\s*5364", words), "the number is still there"
