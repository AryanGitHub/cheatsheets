# 07. `grep` & Regular Expressions — Quick Revision Cheat Sheet

> **Series:** Linux CLI & Text Processing · **Pages:** 3 (Page 1: Flags & Bricks 1–3 / Page 2: Bricks 4–5, BRE vs. ERE & Mistakes / Page 3: Reading Regex & 11 Scenarios)
> **Scope:** Complete `grep` command flags, the 5 regex LEGO bricks, Basic vs. Extended regex (`-E` / `-F`), common pitfalls, and `server.log` troubleshooting scenarios.

```text
Usage: grep [options] 'pattern' [file...]   |   Direct file: grep 'ERROR' server.log   |   Pipe: history | grep 'tmux'
```

> **Golden Habit:** Always wrap your pattern in **single quotes (`'...'`)**. Without them, your shell may expand `$` or `*` before `grep` sees them.

## ⚡ Quick Reference Card — Essential `grep` Flags (Combinable: `grep -in`, `grep -Ew`)

| Flag | Meaning | Example | What It Does |
| :--- | :--- | :--- | :--- |
| **`-i`** | Ignore case | `grep -i 'error' server.log` | Matches `error`, `Error`, and `ERROR` |
| **`-n`** | Line numbers | `grep -n 'error' server.log` | Shows the line number for each match |
| **`-r`** | Recursive | `grep -rn 'TODO' .` | Searches all files inside a folder and its subfolders |
| **`-v`** | Invert match | `grep -v '^#' server.log` | Prints lines that do **not** match |
| **`-c`** | Count | `grep -c 'WARN' server.log` | Prints only the number of matching lines |
| **`-l`** | Files only | `grep -rl 'apiKey' .` | Lists only filenames that contain a match |
| **`-w`** | Whole word | `grep -nw 'admin' server.log` | Matches `admin`; skips `administrator` and `product_404` |
| **`-E`** | Extended regex | <code>grep -E 'WARN&#124;ERROR' server.log</code> | Enables modern `+`, `?`, `{ }`, <code>&#124;</code>, `( )` without backslashes |
| **`-F`** | Fixed string | `grep -F '$49.99' server.log` | Turns regex **off** (treats `.`, `$`, `[` as plain literal text) |
| **`-A N` / `-B N` / `-C N`** | Context lines | `grep -A 2 '500' server.log` | Shows `N` lines **A**fter, **B**efore, or around (**C**ontext) a match |
| **`-o`** | Only match | `grep -oE 'user=[a-z]+' server.log` | Prints **only** the matched text instead of the whole line |
| **`--exclude-dir`** | Skip folders | `grep -rn --exclude-dir={.git,node_modules} 'pat' .` | Excludes folders in recursive search (no short flag; no spaces after commas) |

## 🧠 Core Concepts — Regex Bricks 1 to 3 (`Ctrl + F` with Superpowers)

* **Brick 1 — Plain Text:** Letters/numbers match literally, 1 char at a time (`cat` matches `cat`, `catalog`, `scatter`).
* **Brick 2 — Pin to Start or End (`^` front door, `$` back door):**

| Pattern | Plain English | Matches | Skips |
| :--- | :--- | :--- | :--- |
| **`^#`** | Starts with `#` | `# Production Log` | `item #1` |
| **`OK$`** | Ends with `OK` | `GET /api/health 200 OK` | `OKAY` |
| **`^$`** | Empty line | *(blank line)* | any line with text |

* **Brick 3 — Wildcard (`.`) & Square Brackets (3 distinct uses):**
  * **`.` (Blank Scrabble tile):** Matches any single character (`c.t` matches `cat`, `cot`, `c9t`).
  * **A. `[...]` — Pick ONE Character:** Always matches **1 single char**: `[45]` (`4` or `5`), `[3-5]` (`3`/`4`/`5`; e.g. `08:0[3-5]` → `08:03`, `08:04`, `08:05`), `[0-9]` (digit), `[a-z]` (lowercase letter). Add repeat after it for multiple chars (`[a-z]+` → `admin`).
  * **B. `[^...]` — Pick ONE Character NOT Listed:** `^` as the **very first char inside `[...]`** means **"anything EXCEPT these"** (outside `[...]`, `^` means start-of-line). `[^]]` = any char except `]`; `[^]]+` = grab chars until `]` (stops greedy overshoot).
  * **C. `\[...\]` — Literal Square Brackets:** Escape with **`\`** to match real `[db]`/`[http]`: `grep '[db]' server.log` ❌ (matches `d` OR `b`) vs `grep '\[db\]' server.log` ✅ (exact `[db]`).

<div class="page-break" style="page-break-before: always; break-before: page;"></div>

> **07. `grep` & Regular Expressions — Page 2** · *Bricks 4–5, Comparison, Basic vs. Extended & Mistakes*

## 🧠 Core Concepts — Regex Bricks 4 & 5

* **Brick 4 — Repeat Symbols (`?`, `+`, `*`, `{n}`):** Apply **only to the single piece directly before it** (one char, `[...]`, or `(...)`):
  * **`?`** = 0 or 1 time (`orders?` → `order`, `orders`) · **`+`** = 1 or more (`user=[a-z]+` → `user=admin`, `user=guest`)
  * **`*`** = 0 or more; pair with `.` for **`.*`** (**"anything in between"**: `ERROR.*timeout` matches `ERROR` followed later on the line by `timeout`)
  * **`{n}` / `{n,m}`** = exact or range count (`[45][0-9]{2}` → `401`, `404`, `500`, `503`; `[0-9]{1,3}` → 1–3 digits)
* **Brick 5 — Grouping (`(...)`) and Choices (`|`):** Parentheses bundle characters so `|` or repeats apply to the **whole bundle**:
  * **With `|`:** `GET|POST /api/checkout` ❌ (`GET` anywhere OR `POST /api/checkout`) vs **`(GET|POST) /api/checkout`** ✅
  * **With `{n}`:** **`([0-9]{1,3}\.){3}[0-9]{1,3}`** (IPv4) → `([0-9]{1,3}\.)` = 1–3 digits + literal dot (`192.`), `{3}` = repeat chunk 3× (`192.168.1.`), `[0-9]{1,3}` = final 1–3 digits (`10`).

### Quick Comparison: `[...]` vs. `[^...]` vs. `(...)` vs. `\[...\]`
| Syntax | What It Means | Example | Matches |
| :--- | :--- | :--- | :--- |
| **`[...]`** | Pick **1 character** from list | `[45]` or `[a-z]` | `4` or `5` (single char) |
| **`[^...]`** | Pick **1 character NOT** in list | `[^]]+` | Any text up to the next `]` |
| **`(...)`** | **Group whole words/chunks** for <code>&#124;</code> or repeats | <code>(GET&#124;POST)</code> | Whole word `GET` or `POST` |
| **`\[...\]`** | Match **literal `[` and `]`** in text | `\[db\]` | Literal text `[db]` |

### Basic Regex (`grep`) vs. Extended Regex (`grep -E`)
`grep` (1973) only had older bricks (`.`, `^`, `$`, `*`, `[...]`). Newer bricks (`+`, `?`, `{ }`, `|`, `( )`) need backslashes in Basic Regex (`\+`, `\?`, `\|`, `\( \)`), or zero backslashes with **`grep -E`**:

| What You Want | Basic Regex (`grep`) | Extended Regex (`grep -E`) |
| :--- | :--- | :--- |
| `WARN` or `ERROR` | <code>grep 'WARN\&#124;ERROR' server.log</code> | <code>grep -E 'WARN&#124;ERROR' server.log</code> |
| One or more letters | `grep 'user=[a-z]\+' server.log` | `grep -E 'user=[a-z]+' server.log` |
| Optional `s` | `grep -w 'orders\?' server.log` | `grep -Ew 'orders?' server.log` |
| Exactly 2 digits | `grep -w '[45][0-9]\{2\}' server.log` | `grep -Ew '[45][0-9]{2}' server.log` |
| Group an OR | <code>grep '\(GET\&#124;POST\) /api/checkout' server.log</code> | <code>grep -E '(GET&#124;POST) /api/checkout' server.log</code> |

> **Simple Rule:** Always use **`grep -E`** when your pattern has `+`, `?`, `{ }`, `|`, or `( )`. Use **`grep -F`** for zero regex at all.

## ⚠️ Gotchas, Traps & Common Mistakes

| Mistake | Why It Fails | Fix |
| :--- | :--- | :--- |
| `grep -i 'ERROR*timeout'` | `*` repeats only `R`, not "anything in between" | `grep -i 'ERROR.*timeout'` |
| `grep '/[db/]'` | Forward slash `/` does not escape; use **backslash `\`** | `grep '\[db\]'` |
| <code>grep -E 'GET&#124;POST /api/checkout'</code> | <code>&#124;</code> splits entire pattern (`GET` anywhere OR `POST /api/checkout`) | <code>grep -E '(GET&#124;POST) /api/checkout'</code> |
| `grep -E '[45][0-9]{2}'` | Matches `404` inside `product_404` | Add `-w`: `grep -Ew '[45][0-9]{2}'` |
| `grep '192.168.1.10'` | `.` is a wildcard, and it also matches `.100` | `grep -Fw '192.168.1.10'` |
| `grep '--strict-mode'` | `grep` thinks `--strict-mode` is a flag | Use `--`: `grep -- '--strict-mode'` |
| `grep -oE '\[.*\]'` | Greedy `.*` grabs from first `[` to last `]` on the line | `grep -oE '\[[^]]+\]'` |

<div class="page-break" style="page-break-before: always; break-before: page;"></div>

> **07. `grep` & Regular Expressions — Page 3** · *Reading Regex Out Loud & 11 Real-World Scenarios*

## 💡 Deep-Dive — Reading Regex Out Loud (Left to Right)

1. **`^2026-12-13 08:0[3-5]:`** → *"Starts with `2026-12-13 08:0`, then `3`, `4`, or `5`, then `:`."*
2. **`(GET|POST) /api/checkout`** → *"Either `GET` or `POST`, then a space, then `/api/checkout`."*
3. **`\[[^]]+\]`** → *"A literal `[`, followed by one or more characters that are NOT `]`, followed by a literal `]`."*

## 🎯 Active Recall Scenarios (`server.log`) — Test Yourself Before Checking Commands

| # | Scenario / Goal | Command |
| :--- | :--- | :--- |
| **1** | Catch all errors (any case) with line numbers | `grep -in 'error' server.log` |
| **2** | Read a crash report and the 2 stack-trace lines beneath it | `grep -n -A 2 '500 Internal' server.log` |
| **3** | Clean up noisy log (hide `#` comments, blank lines, `DEBUG`) | <code>grep -vE '^#&#124;^$&#124;DEBUG' server.log</code> |
| **4** | Audit exact user `admin` without matching `administrator` | `grep -nw 'admin' server.log` |
| **5** | Trace exact IP `192.168.1.10` without matching `.100` | `grep -Fwn '192.168.1.10' server.log` |
| **6** | Search for literal price (`$49.99`) or CLI flag (`--strict-mode`) | `grep -nF '$49.99' server.log` · `grep -n -- '--strict-mode' server.log` |
| **7** | Match TWO conditions (AND logic: `[http]` and `POST`) | `grep '\[http\].*POST' server.log` *(or <code>grep '\[http\]' server.log &#124; grep 'POST'</code>)* |
| **8** | Zoom in on specific time window (`08:03` through `08:05`) | `grep '^2026-12-13 08:0[3-5]:' server.log` |
| **9** | Find all `4xx`/`5xx` HTTP failures without `product_404` | `grep -Ew '[45][0-9]{2}' server.log` |
| **10** | Extract only usernames (`user=...`) or component tags (`[http]`, `[db]`) | `grep -oE 'user=[a-z]+' server.log` · `grep -oE '\[[^]]+\]' server.log` |
| **11** | Count & rank busiest component tags or top IP addresses | <code>grep -oE '\[[^]]+\]' server.log &#124; sort &#124; uniq -c &#124; sort -nr</code> <br> <code>grep -oE '([0-9]{1,3}\.){3}[0-9]{1,3}' server.log &#124; sort &#124; uniq -c &#124; sort -nr</code> |

## 🛠️ Quick Reference — Copy-Paste Pipeline Breakdown (Scenario 11)
* `grep -oE ...`: Extract **only** the matching token (tag or IPv4), one per line.
* `sort`: Group identical tokens together (`uniq -c` requires sorted input).
* `uniq -c`: Collapse duplicates and prepend occurrence count.
* `sort -nr`: Sort numerically (`-n`) in reverse/descending order (`-r`) so top hitters appear first.
