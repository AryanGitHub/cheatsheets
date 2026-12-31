# 03. Bash Exit Codes & Control Flow (`if/else`) — Quick Revision Cheat Sheet

> **Series:** Bash Scripting · **Module:** 3 of 6 · **Pages:** 2 (Front: Quick Reference / Back: Patterns, Q&A & Challenges)
> **Scope:** Exit codes (`$?`), `if/elif/else` conditionals with `[[ ]]`, test operators (files, strings, numbers), `&&` / `||` one-line shortcuts, and POSIX `[ ]` differences.

## ⚡ Quick Reference Card

| Syntax / Concept | Purpose | Notes |
| :--- | :--- | :--- |
| `$?` | Exit code of last command | **`0`** = Success (True); **`1`–`255`** = Failure / Error (False) |
| `exit 1` / `exit 0` | Stop script immediately | `exit 1` signals error; `exit 0` explicitly signals success |
| `if [[ cond ]]; then ... fi` | Standard Bash conditional | `then` = `{`, `fi` = `}` (`if` reversed). **Spaces inside `[[ ]]` required!** |
| `&&` / `||` | One-line conditional chains | <code>cmd1 && cmd2</code> runs on success (`0`); <code>cmd1 &#124;&#124; cmd2</code> runs on failure (non-`0`) |

### Essential Test Operators (`[[ ... ]]`)
| Category | Operator | Meaning | Example |
| :--- | :--- | :--- | :--- |
| **Files** | `-f` / `-d` / `-e` | Regular file / Directory / Any path exists | `[[ -f "data.txt" ]]` · `[[ -d "/var/log" ]]` · `[[ -e "$path" ]]` |
| **Logic** | `!` | Negation (NOT) | `[[ ! -f "data.txt" ]]` |
| **Strings** | `==` / `!=` | Equal / Not equal | `[[ "$env" == "prod" ]]` |
| | `-z` / `-n` | Empty string (zero length) / Not empty | `[[ -z "$1" ]]` · `[[ -n "$name" ]]` |
| **Numbers** | `-eq` / `-ne` | Equal / Not equal | `[[ "$count" -eq 0 ]]` |
| | `-gt` / `-lt` | Greater than / Less than | `[[ "$age" -gt 18 ]]` |
| | `-ge` / `-le` | Greater or equal / Less or equal | `[[ "$score" -ge 50 ]]` |

## 🧠 Core Concepts & Rules

### 1. Checking Exit Codes & `if / elif / else`
Every Linux command returns an exit code in `$?`. `if` runs a command or `[[ ... ]]` test and enters the `then` branch when its exit code is **`0`**:

```bash
if [[ -z "$target" ]]; then
    echo "Usage: $0 <filename_or_folder>"
    exit 1
elif [[ -f "$target" ]]; then
    echo "'$target' is a regular file."
elif [[ -d "$target" ]]; then
    echo "'$target' is a directory."
else
    echo "'$target' does not exist."
fi
```

### 2. Testing Commands Directly & One-Line Shortcuts
Because `if` only checks exit code `0`, you can test regular commands directly without `[[ ]]`:

```bash
if grep -q "ERROR" app.log; then echo "Found an error in the log!"; fi
mkdir -p logs && cd logs                       # cd runs only if mkdir succeeded
cat config.txt || echo "Config file not found!" # Fallback runs only if cat failed
```

## ⚠️ Gotchas, Traps & Common Mistakes

* **Missing spaces inside `[[ ]]`:** `if [[ -z "$target"]]; then` throws `syntax error near ';'` because Bash glues `"$target"` and `]]` together. Always put spaces after `[[` and before `]]`.
* **Bash `[[ ]]` vs. POSIX `[ ]` / `test`:**
  * Older `[ ]` / `test` crashes with `"too many arguments"` on unquoted variables with spaces (e.g. `name="John Doe"`) and needs separate pairs to combine conditions: `[ "$a" -gt 1 ] && [ "$b" -lt 5 ]`.
  * Modern `[[ ]]` handles spaces/empty variables safely and combines conditions inside one pair: `[[ $a -gt 1 && $b -lt 5 ]]`.
  * **Rule of thumb:** `#!/usr/bin/env bash` → always **`[[ ]]`**. Minimal POSIX `#!/bin/sh` (e.g., Alpine Linux) → **`[ ]`** or **`test`**, and `"$quote"` every variable.

<div class="page-break" style="page-break-before: always; break-before: page;"></div>

> **03. Bash Exit Codes & Control Flow (`if/else`) — Page 2 (Back)** · *Patterns, Q&A & Practice Challenges*

## 🛠️ Practical Workflows & Sandbox Setup

### Sandbox & Exit Code Check
```bash
mkdir -p ~/bash_sandbox/module3 && cd ~/bash_sandbox/module3
ls /tmp && echo $?                         # Prints 0 (success)
ls /folder_that_does_not_exist; echo $?    # Prints 2 (failure)
```

### Semicolon (`;`) vs. Multi-Line Syntax
`;` means **"end of command"** (identical to pressing **Enter**), so both forms below behave identically:

```bash
# Compact (using ;)                          # Multi-line (no ; needed)
if [[ -z "$target" ]]; then                 if [[ -z "$target" ]]
    echo "Empty"                            then
fi                                              echo "Empty"
                                            fi
```

## 💡 Deep-Dive Q&A

* **What is `[[ -z "$target" ]];` actually executing?** `[[ ... ]]` is a built-in **Bash keyword** (extended test) that evaluates the condition and returns exit code `0` (true) or `1` (false) for `if` to read. `-z` means **zero length** (empty `""`). Double-quoting `"$target"` remains a good safety habit even though `[[ ]]` is forgiving.
* **Why is `[[ ]]` safer than `[ ]` or `test`?** Legacy `test` / `[` breaks on unquoted spaces or empty variables (`"too many arguments"`) and forces separate brackets for `&&`. `[[ ]]` handles them cleanly in one construct.
* **Can regular Linux commands go in `if` without brackets?** Yes (`if grep -q "ERROR" app.log; then`), because `if` inspects *any* command's exit code (`0` = true).
* **What are `then` and `fi`?** Bash **keywords** (not standalone commands) acting like `{ ... }` in JS, C, or Java: `then` = `{` (start block), `fi` = `}` (`if` spelled backwards).

## 🎯 Active Recall Drill & Hands-On Exercises

### Core Exercise: `safe_mkdir.sh`
1. Take a folder name as `$1`.
2. If `$1` is empty (`-z`), print an error and `exit 1`.
3. If the folder already exists (`-d`), print `"Folder '$1' already exists."`.
4. Otherwise, create it (`mkdir -p "$1"`) and print a confirmation.

```bash
#!/usr/bin/env bash
folder="$1"

if [[ -z "$folder" ]]; then
    echo "Error: Please provide a folder name."
    exit 1
elif [[ -d "$folder" ]]; then
    echo "Folder '$folder' already exists."
else
    mkdir -p "$folder"
    echo "Created '$folder' successfully."
fi
```

### Bonus Confidence-Building Challenges (Modules 1–3)
1. **Smart Backup (`smart_backup.sh`):** Take `$1`, check it is not empty (`-z`), check the file exists (`! -f`), then copy it to `${file}_backup_$(date +%F)`.
2. **Project Scaffolder (`new_project.sh`):** Ask for a project name (`read -p`), reject empty or existing folders (`-d`), create `src/`, `docs/`, and `README.md`, and optionally run `git init` if the user enters `y` or `Y`.
3. **Login Gatekeeper (`login.sh`):** Hardcode `correct_user` and `correct_pass`, prompt with `read -p` and `read -sp` (plus `echo ""`), check both with `&&` inside `[[ ]]`, and exit with `0` on success or `1` on failure.
