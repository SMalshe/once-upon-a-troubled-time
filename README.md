# Once Upon a Troubled Time

German 280 final project: an interactive map poster.

Live site: https://smalshe.github.io/once-upon-a-troubled-time/

## Editing the text

1. In this folder, run `python3 serve.py`
2. Open http://localhost:4317 and click **Edit text**
3. Click any bubble, then click any text in its panel to change it. The thesis circle, the dashed link labels, and the ending ("Edit the ending") are editable too.
4. Changes save automatically into `content.json`. Click **Done** to see the result.
5. To update the live site, commit and push:

```
git add content.json
git commit -m "Update text"
git push
```

To undo all edits, replace the contents of `content.json` with `{}`.
