# 05. Bash Pipes, Redirection & Text Processing — Quick Revision Cheat Sheet

> **Series:** Bash Scripting · **Module:** 5 of 6 · **Pages:** 2 (Front: Quick Reference / Back: Templates, Q&A & Exercise)
> **Scope:** Output/input redirection (`>`, `>>`, `2>`, `&>`, `2>&1`, `/dev/null`, `<`, `<<`, `<<<`), `tee`, pipes (`|`), `grep`, copy-paste `cut`/`awk`/`sed` templates, and heredoc execution order.

## ⚡ Quick Reference Card

### Output & Input Redirection Operators
| Operator | What It Does | Example |
| :--- | :--- | :--- |
| **`>`** / **`>>`** | Redirect normal output (`stdout`) to file (overwrite / append) | `echo "Start" > run.log` · `echo "Done" >> run.log` |
| **`2>`** / **`2>>`** | Redirect **errors only** (`stderr`) to file (overwrite / append) | `ls /fake 2> errors.log` · `ls /fake 2>> errors.log` |
| **`&>`** / **`&>>`** | Redirect **both** output and errors to file (overwrite / append) | `ls /tmp /fake &> all.log` · `ls /tmp /fake &>> all.log` |
| **`2>&1`** | Merge errors (`2`) into normal output (`1`) — classic `&>` form | `cmd > all.log 2>&1` |
| **`> /dev/null`** | Throw output away (silence a noisy command) | `ping -c 1 google.com > /dev/null` |
| **`<`** | Feed the contents of a **file** into a command | `wc -l < server.log` |
| **`<<`** | **Here Document (heredoc):** feed multi-line block until marker | `cat << 'EOF' > notes.txt` |
| **`<<<`** | **Here String:** feed a single line/string directly into command | `grep "a" <<< "apple"` |
| <code>cmd1 &#124; cmd2</code> | Pipe `stdout` of `cmd1` as `stdin` of `cmd2` | <code>grep "ERROR" server.log &#124; wc -l</code> |
| <code>cmd &#124; tee file</code> | Print to screen **AND** save to file (`tee -a` to append) | <code>./my_script.sh &#124; tee report.log</code> · <code>&#124; tee -a report.log</code> |

## 🧠 Core Concepts & Rules

### 1. Filtering with Pipes & `grep`
```bash
cat server.log | wc -l          # Count total lines in server.log
grep "ERROR" server.log | wc -l # Find ERROR lines, then count them
grep -i "error" server.log      # Case-insensitive (-i)
grep -v "INFO" server.log       # Invert match: everything EXCEPT "INFO" (-v)
grep -n "ERROR" server.log      # Show line numbers (-n)
```

### 2. Three Simple Templates (`cut`, `awk`, `sed`)
No need to memorize complex syntax—keep these 3 copy-paste templates handy:
1. **`cut` (symbol-delimited column):** `echo "apple,banana,mango" | cut -d ',' -f 2` → `banana` (`-d` = divider, `-f` = field/column).
2. **`awk` (space-delimited columns):** `echo "hello big world" | awk '{print $1, $3}'` → `hello world` (`$1`, `$2`, `$3` = words).
3. **`sed` (find & replace):** `echo "I have a cat" | sed 's/cat/dog/g'` → `I have a dog` (`s/old/new/g`; add `-i` as `sed -i ... file` only to edit in-place).

## ⚠️ Gotchas, Traps & Common Mistakes

* **`<< 'EOF'` vs. `<< EOF`:** Single quotes around `'EOF'` keep everything literal (zero `$var` or `$(cmd)` expansion). Unquoted `<< EOF` *will* expand variables inside the heredoc.
* **Redirections run BEFORE the command ("BODMAS rule"):** Bash always wires all input/output plumbing left-to-right *before* launching `cat`. Since `<< 'EOF'` sets `stdin` and `> notes.txt` sets `stdout`, their order makes no difference:
  `cat << 'EOF' > notes.txt` ≡ `cat > notes.txt << 'EOF'` ≡ `> notes.txt cat << 'EOF'`.

<div class="page-break" style="page-break-before: always; break-before: page;"></div>

> **05. Bash Pipes, Redirection & Text Processing — Page 2 (Back)** · *Sandbox, Q&A & Hands-On Practice*

## 🛠️ Practical Workflows & Sandbox Setup

### Sandbox & Sample `server.log`
```bash
mkdir -p ~/bash_sandbox/module5 && cd ~/bash_sandbox/module5

cat << 'EOF' > server.log
2026-12-25 10:01:02 INFO User alice logged in
2026-12-25 10:02:15 ERROR Database connection failed
2026-12-25 10:03:00 INFO User bob logged in
2026-12-25 10:04:45 WARN Disk usage at 85%
2026-12-25 10:05:10 ERROR Timeout reaching payment API
2026-12-25 10:06:00 INFO User alice logged out
EOF
```

## 💡 Deep-Dive Q&A

### What is `cat << 'EOF' > server.log`?
* It is a **Here Document (heredoc)**—a clean way to write multi-line text into a file without opening `nano` or `vim`:
  * **`cat`:** Reads input and outputs it.
  * **`<< 'EOF'`:** Tells Bash to keep reading lines until `EOF` (*End of File*—just a convention; any matching marker like `END` works) appears on its own line. Single quotes `'EOF'` prevent `$variable` and `$(command)` expansion.
  * **`> server.log`:** Saves `cat`'s output into `server.log`.

### What is the "BODMAS rule" (order of execution) for `cat << 'EOF' > notes.txt`?
1. **Wire up redirections (left to right):** `<< 'EOF'` connects your multi-line block to `stdin`; `> notes.txt` creates/opens `notes.txt` and connects it to `stdout`.
2. **Run the command (`cat`):** Only *after* both streams are connected does `cat` run, reading from input and writing to output. That is why all three orderings (`cat << 'EOF' > notes.txt`, `cat > notes.txt << 'EOF'`, `> notes.txt cat << 'EOF'`) are identical.

## 🎯 Active Recall Drill & Hands-On Exercise

### Hands-On Task: `log_report.sh`
Using `server.log` inside `~/bash_sandbox/module5`, create `log_report.sh` that:
1. Extracts all `ERROR` lines from `server.log` and saves them into `errors_only.txt`.
2. Prints the total number of `ERROR` lines found.
3. Extracts and prints the unique usernames (`alice`, `bob`) from the `INFO` lines.

### Reference Solution
```bash
#!/usr/bin/env bash

# 1. Save all ERROR lines to a new file
grep "ERROR" server.log > errors_only.txt

# 2. Count and print total ERROR lines
error_count=$(grep "ERROR" server.log | wc -l)
echo "Total errors found: $error_count"

# 3. Extract unique usernames (optional awk template)
echo "Active users:"
grep "User" server.log | awk '{print $5}' | sort -u
```
