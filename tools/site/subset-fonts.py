"""Makes the small web fonts of the public site from the bundled ones: python tools/site/subset-fonts.py (needs fonttools and brotli)."""
from fontTools import subset
from fontTools.ttLib import TTFont

LETTERS = "".join(chr(code) for code in range(0x20, 0x7F)) + "çğıöşüÇĞİÖŞÜâîûÂÎÛ" + "’‘“”…·×°ØøµΩ±²³→"

# The OFL reserves the name "Anonymous Pro" for the unmodified font, so the subset gets its own name.
FONTS = {
    "poppins": ("Ors Heading", "tanitim/fonts/heading.woff2"),
    "anonymous": ("Ors Numerals", "tanitim/fonts/numerals.woff2"),
}

for source, (family, target) in FONTS.items():
    font = TTFont(f"public/yazi/{source}.ttf")
    options = subset.Options()
    options.flavor = "woff2"
    options.layout_features = ["kern", "liga", "locl", "mark", "mkmk", "ccmp"]
    options.name_IDs = [0, 1, 2, 3, 4, 6, 13, 14]
    subsetter = subset.Subsetter(options)
    subsetter.populate(text=LETTERS)
    subsetter.subset(font)
    for name_id, value in {1: family, 3: f"{family} subset", 4: family, 6: family.replace(" ", "")}.items():
        for record in [r for r in font["name"].names if r.nameID == name_id]:
            font["name"].setName(value, name_id, record.platformID, record.platEncID, record.langID)
    subset.save_font(font, target, options)
    missing = [hex(ord(letter)) for letter in LETTERS if ord(letter) not in font.getBestCmap()]
    print(target, "missing:", missing)
