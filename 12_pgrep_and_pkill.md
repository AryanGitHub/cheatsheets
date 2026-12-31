# 12. `pgrep` & `pkill`

> **Series:** Linux Shell & Process Control · **Pages:** 2 (Front: Quick Reference, Matching Rules & Gotchas / Back: Workflows, Q&A & Drills)
> **Scope:** Finding PIDs by pattern or process attributes (`pgrep`), signaling processes safely (`pkill`), ERE matching rules, 15-char `comm` limit, exit codes, and strict-mode safety.

## Quick Reference

*Both `pgrep` and `pkill` share the exact same filter flags.*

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

## Core Concepts

* **How Matching Works:** Both use **ERE** regex (`^`, `$`, `|`, `+`, `( )`). Without `-f`, they search only `/proc/<PID>/comm` (capped at **15 chars**).
* **Golden Dry-Run Rule:** `pkill` shares the exact same matching flags as `pgrep`—**always preview with `pgrep -af` (or `pgrep -a`) first**.
* **Common Signals:** `SIGTERM` (`15`, default—graceful stop & cleanup) · `SIGHUP` (`1`, reload) · `SIGINT` (`2`, `Ctrl+C`) · `SIGKILL` (`9`, uncatchable forced kill, last resort).
* **Exit Codes (`procps-ng`):** **`0`** = 1+ matched/signaled · **`1`** = no match · **`2`** = syntax/regex error · **`3`** = fatal error (e.g. out of memory).

## ⚠️ Common Mistakes

* **15-char truncation:** `pgrep my_very_long_daemon` finds **0 matches** (`comm` cuts to `my_very_long_da`, warns on `stderr`) → add **`-f`**.
* **Substring kills:** `pkill py` hits `python`, `pypy`, `my_copy_tool` → add **`-x`** (`pkill -x python3`) or `^python3$`.
* **`pgrep -f` outer-shell self-match:** `pgrep` skips its own PID, *but* `bash -c 'pgrep -f worker'` / `ssh host 'pgrep -f worker'` matches the wrapper shell → use **`[w]orker`** or **`-A`** (`--ignore-ancestors`).
* **`set -e` crash on no match:** Exit code **`1`** aborts `set -euo pipefail` scripts → guard with `if pgrep ... >/dev/null; then` or `|| true`.
* **`kill` vs. `pkill` vs. `killall`:** `kill <PID>` (or `%n` job ID) · `pkill <regex>` (ERE + filters) · `killall <name>` (exact name on Linux; **avoid on Solaris/other Unix**, where it kills *all* processes!).

<div class="page-break" style="page-break-before: always; break-before: page;"></div>

> **12. `pgrep` & `pkill` — Page 2 (Back)** · *Workflows, Q&A & Drills*

## Workflows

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

## Q&A

* **Why does `pgrep my_long_script_name` fail even when running?**
  * Without `-f`, `pgrep` searches only the 15-char `comm` name (e.g. `bash` for `./script.sh`, or the first 15 chars of a binary).
  * `-f` (`--full`) searches the full `/proc/<PID>/cmdline` string instead.
* **How does `[w]orker` prevent matching wrapper commands?**
  * `[w]orker` matches literal `worker` (hits the real process), while `bash -c 'pgrep -f [w]orker'` contains literal `[w]orker` (does **not** match).
  * On `procps-ng`, `-A` (`--ignore-ancestors`) also excludes ancestor shells/wrappers.
* **What is the difference between `-u` (`--euid`) and `-U` (`--uid`)?**
  * `-u` = **effective** UID (who it runs as now, e.g. `root` for `sudo`/`setuid`).
  * `-U` = **real** UID (who originally launched it).
* **When should I use `SIGTERM` vs. `-9` (`SIGKILL`)?**
  * Always try default `SIGTERM` (`-TERM`) first so the process flushes buffers, closes files/sockets, and removes locks.
  * Use `-9` (`SIGKILL`) only if it hangs and ignores `SIGTERM`.

## Recall Drills

| # | Drill Prompt | Exact Solution |
| :-: | :--- | :--- |
| **1** | Preview all running `python` processes showing PIDs and full command lines without killing anything. | `pgrep -af python` |
| **2** | Find the **newest** `nginx` PID and inspect its systemd unit status in one line. | `systemctl status "$(pgrep -n nginx)"` |
| **3** | Send `SIGHUP` to exact process `dnsmasq` and print what was signaled. | `sudo pkill -e -HUP -x dnsmasq` |
| **4** | Safely stop user `bob`'s `etl_job.py` script (preview first, avoid wrapper self-match, graceful stop). | `pgrep -af -u bob '[e]tl_job\.py'` <br> `pkill -ef -u bob '[e]tl_job\.py'` |
| **5** | Test if `redis-server` is running inside a `set -euo pipefail` script without aborting on exit code `1`. | `if pgrep -x redis-server >/dev/null; then ... fi` |
| **6** | Output all child PIDs of parent PID `1234` as a comma-separated list on one line. | `pgrep -d, -P 1234` |
