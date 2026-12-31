# 06. Bash Production Habits: Functions, Strict Mode & `cron` — Quick Revision Cheat Sheet

> **Series:** Bash Scripting · **Module:** 6 of 6 · **Pages:** 2 (Front: Quick Reference / Back: Patterns, Q&A & Capstone)
> **Scope:** Reusable functions (`local`), returning status codes vs. stdout data, accessing main script vs. function arguments, strict mode (`set -euo pipefail`), and `cron` scheduling.

## ⚡ Quick Reference Card

| Syntax / Command | Purpose | Notes |
| :--- | :--- | :--- |
| `my_func() { local x="$1"; ... }` | Define reusable function | Use `local` so variables don't overwrite globals; call like a command (`log_message "INFO" "Hello"`) |
| `return 0` / `return 1` | Return status code (`0`–`255`) | True/Success (`0`) or False/Failure (`1`–`255`) for `if` tests |
| `res=$(my_func)` | Capture data echoed by function | Captures `stdout`; avoid extra debug `echo` inside such functions |
| `((count++))` vs `$((a + b))` | Math in place vs. return value | `(( ))` silent statement; `$(( ))` arithmetic expansion |
| `set -euo pipefail` | Strict mode safety net | Put directly under shebang in every production script |
| `crontab -e` / `crontab -l` | Edit / List `cron` schedules | Always use full absolute paths (never `./` or `~/`) |

### Argument Scope: Main Script vs. Inside a Function
| Variable | Outside a Function (Main Script) | Inside a Function |
| :--- | :--- | :--- |
| **`$0`** | Script's filename | Still script's filename (never changes) |
| **`$1`, `$2`** | 1st and 2nd script arguments | 1st and 2nd **function** arguments (shadows script args!) |
| **`$@` / `$#`** | All script args / Script arg count | All **function** args / Function arg count |

## 🧠 Core Concepts & Rules

### 1. Strict Mode (`set -euo pipefail`)
By default, Bash keeps executing even after a command fails on line 5. Always start production scripts with:

```bash
#!/usr/bin/env bash
set -euo pipefail
```
* **`-e` (Exit on error):** Stop immediately if any command returns a non-zero exit code.
* **`-u` (Unset variables):** Stop if you reference an undefined variable/typo (prevents `rm -rf "$FOLDRE/"` from becoming `rm -rf "/"`).
* **`-o pipefail`:** If any command inside a pipe (`cmd1 | cmd2`) fails, mark the entire pipe as failed.

### 2. Scheduling with `cron` (`crontab -e` / `crontab -l`)
```text
┌───────────── minute (0 - 59)
│ ┌───────────── hour (0 - 23)
│ │ ┌───────────── day of month (1 - 31)
│ │ │ ┌───────────── month (1 - 12)
│ │ │ │ ┌───────────── day of week (0 - 6, Sunday = 0)
* * * * *  /full/path/to/your/script.sh
```
* `0 9 * * * /home/yourname/scripts/backup.sh` — Every day at **9:00 AM**
* `*/15 * * * * /home/yourname/scripts/check.sh` — Every **15 minutes**
* `0 2 * * 0 /home/yourname/scripts/cleanup.sh` — Every **Sunday at 2:00 AM**

## ⚠️ Gotchas, Traps & Common Mistakes

* **`$1`/`$2` shadowing inside functions:** Save main script arguments at the top (`script_arg1="$1"`, `all_script_args=("$@")`) before calling functions.
* **`echo ((a + b))` syntax error:** `(( ... ))` runs silently and produces no output; always write `echo $((a + b))`.
* **Relative paths in `cron`:** Never write `./script.sh` or `~/` in `crontab`—always use full paths like `/home/yourname/...`.

<div class="page-break" style="page-break-before: always; break-before: page;"></div>

> **06. Bash Production Habits: Functions, Strict Mode & `cron` — Page 2 (Back)** · *Patterns, Q&A & Final Capstone*

## 🛠️ Practical Workflows & Sandbox Setup

### Sandbox & Function Patterns (`mkdir -p ~/bash_sandbox/module6 && cd ~/bash_sandbox/module6`)
```bash
log_message() {
    local level="$1"    # 'local' keeps this variable inside the function
    local msg="$2"
    echo "[$(date +%H:%M:%S)] [$level] $msg"
}
log_message "INFO" "Starting daily cleanup..."
```
Preserving script arguments alongside function arguments:

```bash
#!/usr/bin/env bash
script_arg1="$1"
script_arg2="$2"
all_script_args=("$@")

my_function() {
    local func_arg1="$1"
    local func_arg2="$2"
    echo "Script name (\$0):     $0"
    echo "Script arg 1:          $script_arg1"
    echo "Script arg 2:          $script_arg2"
    echo "All script args:       ${all_script_args[@]}"
    echo "Function arg 1 (\$1):  $func_arg1"
    echo "Function arg 2 (\$2):  $func_arg2"
}
my_function "hello" "world"
```

## 💡 Deep-Dive Q&A

* **Do Bash functions have return values?** Yes—in **two ways**:
  1. **Status code (`return` — `0` to `255` only):** `is_even() { local num="$1"; if (( num % 2 == 0 )); then return 0; else return 1; fi; }` → test with `if is_even 4; then echo "4 is even!"; fi`.
  2. **Actual data (`echo` + `$(...)`):** `add_numbers() { local a="$1"; local b="$2"; echo $((a + b)); }` → capture with `result=$(add_numbers 10 25)` (`35`). *(Avoid extra debug `echo` statements inside data-returning functions, or they get captured into `$result`.)*
* **Why `echo $((a + b))` and not `echo ((a + b))`?** `(( a + b ))` without `$` is a standalone command for updating variables (`((count++))`) or testing conditions (`if (( a > b ))`) with zero stdout. `$(( a + b ))` with `$` triggers arithmetic expansion so Bash replaces it with the answer before `echo` runs.

## 🎯 Active Recall Drill & Final Capstone Exercise

### Capstone Task: `daily_health.sh`
Inside `~/bash_sandbox/module6`, create `daily_health.sh` that:
1. Starts with `#!/usr/bin/env bash` and `set -euo pipefail`.
2. Defines a `print_section()` function taking a title (`$1`) and printing `=== $1 ===`.
3. Prints a mini system report: **Date & User** (`date`, `whoami`), **Disk Space** (`df -h /`), and **Memory Usage** (`free -h`).
4. Saves the report to `health_YYYY-MM-DD.log` while showing it on screen (`tee`).

### Reference Solution
```bash
#!/usr/bin/env bash
set -euo pipefail
report_file="health_$(date +%F).log"

print_section() {
    local title="$1"
    echo ""; echo "=== $title ==="
}

generate_report() {
    print_section "Date & User";  echo "Date: $(date)"; echo "User: $(whoami)"
    print_section "Disk Space";   df -h /
    print_section "Memory Usage"; free -h
}

generate_report | tee "$report_file"
echo ""; echo "Report saved to $report_file"
```
Run it with: `chmod +x daily_health.sh && ./daily_health.sh`
