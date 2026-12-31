# 12. `pgrep` & `pkill` (Process Lookup & Signaling) — Quick Revision Cheat Sheet

> **Series:** Linux Shell & Process Control · **Pages:** 2 (Front: Quick Reference, Matching Rules & Gotchas / Back: Workflows, Q&A & Drills)
> **Scope:** Finding PIDs by pattern or process attributes (`pgrep`), signaling processes safely (`pkill`), ERE matching rules, 15-char `comm` limit, exit codes, and strict-mode safety.

## ⚡ Quick Reference Card (`pgrep` & `pkill` Share the Exact Same Filter Flags)

| Command / Flag | Purpose | Example / Key Detail |
| :--- | :--- | :--- |
| `pgrep <pattern>` | Print matching PIDs (one per line) | `pgrep sshd` (matches short process name using ERE regex) |
| `-l` / `--list-name` | Show PID + short process name | `pgrep -l python` → `48215 python3` |
| `-a` / `--list-full` | Show PID + full command line | `pgrep -a nginx` (great before `systemctl status <PID>`) |
| `-f` / `--full` | Match against **full command line** | `pgrep -af 'python3.*app\.py'` (escapes 15-char name limit) |
| `-x` / `--exact` | Match **entire** name (or cmdline with `-f`) | `pgrep -x bash` (skips `bash_helper`) |
| `-i` / `--ignore-case` | Case-insensitive pattern matching | `pgrep -ia docker` |
| `-u <ID,...>` / `-U <ID,...>` | Filter by **effective** UID / **real** UID | `pgrep -u alice` · `pgrep -U 1000` (comma-separated lists allowed) |
| `-n` / `-o` | Select **newest** / **oldest** match only | `pgrep -n nginx` (most recent) · `pgrep -o nginx` (oldest) |
| `-c` / `-v` | **Count** matches / **Invert** match | `pgrep -c sshd` · `pgrep -v -u root bash` |
| `-P <PPID,...>` / `-t <tty>` | Children of parent PID / By terminal | `pgrep -P 1234` · `pkill -t pts/2` |
| `-d <str>` / `-A` | Output delimiter / Ignore ancestors | `pgrep -d, python` (`12,34`) · `-A` skips outer shell ancestors |
| `pkill <pattern>` | Send `SIGTERM` (`15`) to matches | `pkill sleep` (graceful stop; **always preview with `pgrep` first**) |
| `pkill -<SIG>` / `--signal` | Send custom signal (name or number) | `pkill -HUP nginx` · `pkill -9 <pat>` · `pkill --signal USR1 <pat>` |
| `pkill -e` (`--echo`) | Print PID & name of signaled procs | `pkill -ef 'worker\.py'` |

## 🧠 Core Concepts & Matching Rules

* **How Matching Works (ERE + 15-Char `comm` Default):** Both `pgrep` and `pkill` use **Extended Regular Expressions (ERE)** (`^`, `$`, `|`, `+`, `( )`). Without `-f`, they search only the kernel's short process name (`/proc/<PID>/comm`), strictly capped at **15 characters**.
* **Golden Dry-Run Rule:** Because `pkill` accepts the exact same matching flags as `pgrep`, **always preview targets with `pgrep -af` (or `pgrep -a`) before running `pkill`**.
* **Common Signals:** `SIGTERM` (`15`, default—graceful shutdown & cleanup) · `SIGHUP` (`1`, reload config) · `SIGINT` (`2`, `Ctrl+C`) · `SIGKILL` (`9`, immediate forced kill—uncatchable, last resort).
* **Exit Codes (`procps-ng`):** **`0`** = 1+ processes matched (and signaled) · **`1`** = no match (or none signaled) · **`2`** = syntax / invalid regex error · **`3`** = fatal error (e.g. out of memory).

## ⚠️ Gotchas, Traps & Common Mistakes

* **15-character process name truncation:** `pgrep my_very_long_daemon` returns **zero matches** (and warns on `stderr`) because the kernel truncates `comm` to 15 chars (`my_very_long_da`). Fix: add **`-f`** (`pgrep -f my_very_long_daemon`).
* **Accidental substring kills:** `pkill py` kills `python`, `pypy`, and `my_copy_tool`! Always pair with **`-x`** (`pkill -x python3`) or regex anchors (`^python3$`).
* **`pgrep -f` outer-shell self-match trap:** `pgrep` skips its own PID, *but* inside `bash -c 'pgrep -f worker'` or `ssh host 'pgrep -f worker'`, the parent command line contains `worker`, so `-f` matches the wrapper shell! Fix: **`[w]orker`** regex trick (`pgrep -f '[w]orker'`) or **`-A`** (`--ignore-ancestors`).
* **`set -e` crash on no match:** `pgrep` exits **`1`** when nothing matches, aborting a `set -euo pipefail` script! Always guard with `if pgrep ... >/dev/null; then` or `|| true`.
* **`kill` vs. `pkill` vs. `killall`:** `kill <PID>` takes numeric PIDs (or `%n` job IDs); `pkill <regex>` takes ERE patterns + attribute filters; `killall <name>` matches exact command names by default on Linux (avoid on non-Linux Unix like Solaris where `killall` kills *all* processes!).

<div class="page-break" style="page-break-before: always; break-before: page;"></div>

> **12. `pgrep` & `pkill` (Process Lookup & Signaling) — Page 2 (Back)** · *Practical Workflows, Q&A & Recall Drills*

## 🛠️ Practical Workflows

### 1. Safe Two-Step Lookup & Kill (Preview First!)
```bash
pgrep -af 'python3.*worker\.py'            # 1. Inspect exact PIDs and full command lines
pkill -ef 'python3.*worker\.py'            # 2. Send SIGTERM gracefully and echo killed targets
```

### 2. Inspecting Matches with `ps` & `systemctl`
```bash
pgrep -a sshd                              # Quick PID + full command line check
systemctl status "$(pgrep -n nginx)"       # Trace newest nginx PID to its systemd unit
ps -fp "$(pgrep -d, -u "$USER" bash)"      # Format comma-separated PIDs into detailed ps output
```

### 3. Reloading, Tree Cleanup & Terminal Eviction
```bash
sudo pkill -HUP -x nginx                   # Reload Nginx config without full stop (SIGHUP)
pkill -9 -f '[b]ackup_sync\.sh'            # Last-resort SIGKILL using [b] trick against wrapper match
pkill -P 48215                             # Terminate all direct child processes of PPID 48215
sudo pkill -u alice -t pts/2               # Kill alice's processes attached to terminal pts/2
```

### 4. Strict-Mode Safe Check (`set -euo pipefail`)
```bash
if pgrep -f '[m]y-service' >/dev/null; then
    echo "Running (PIDs: $(pgrep -d ' ' -f '[m]y-service'))"
else
    echo "Not running (pgrep returned exit status 1)"
fi
```

## 💡 Deep-Dive Q&A

* **Why does `pgrep my_long_script_name` fail even when the script is running?** Without `-f`, `pgrep` searches only the kernel's 15-character `comm` name (e.g. `bash` for `./script.sh`, or the first 15 chars of an executable). `-f` (`--full`) searches the complete `/proc/<PID>/cmdline` string instead.
* **How does the `[w]orker` regex trick prevent matching wrapper commands?** `[w]orker` is a character class matching literal `worker`. A running worker's cmdline has `worker` (matches!), while `bash -c 'pgrep -f [w]orker'` contains literal `[w]orker` (does **not** match `[w]orker`). On `procps-ng`, `-A` (`--ignore-ancestors`) also excludes ancestor shells/wrappers.
* **What is the difference between `-u` (`--euid`) and `-U` (`--uid`)?** `-u` matches the **effective** user ID (who the process currently runs with—e.g. `root` for `sudo` or `setuid` binaries), whereas `-U` matches the **real** user ID (who originally launched it).
* **When should I use default `SIGTERM` vs. `-9` (`SIGKILL`)?** Always start with default `SIGTERM` (or `-TERM`) so the process can flush buffers, close files/sockets, and clean up locks. Use `-9` (`SIGKILL`) only if the process hangs and ignores `SIGTERM`.

## 🎯 Active Recall Drills (Test Yourself Before Checking Answers)

| # | Drill Prompt | Exact Solution |
| :-: | :--- | :--- |
| **1** | Preview all running `python` processes showing PIDs and full command lines without killing anything. | `pgrep -af python` |
| **2** | Find the **newest** `nginx` PID and inspect its systemd unit status in one line. | `systemctl status "$(pgrep -n nginx)"` |
| **3** | Send `SIGHUP` to exact process `dnsmasq` and print what was signaled. | `sudo pkill -e -HUP -x dnsmasq` |
| **4** | Safely stop user `bob`'s `etl_job.py` script (preview first, avoid wrapper self-match, graceful stop). | `pgrep -af -u bob '[e]tl_job\.py'` <br> `pkill -ef -u bob '[e]tl_job\.py'` |
| **5** | Test if `redis-server` is running inside a `set -euo pipefail` script without aborting on exit code `1`. | `if pgrep -x redis-server >/dev/null; then ... fi` |
| **6** | Output all child PIDs of parent PID `1234` as a comma-separated list on one line. | `pgrep -d, -P 1234` |
