# 11. `journalctl` System Logs — Quick Revision Cheat Sheet

> **Series:** Linux Administration · **Source:** *journalctl Basics: How to Easily Check Your Linux Logs* (Learn Linux TV)
> **Pages:** 2 (Front: Quick Reference, Concepts, Pager & Time Filters / Back: Troubleshooting, UID, Vacuum & Workflows)

## ⚡ Quick Reference Card (`journalctl`)

| Action | Command | Notes |
| :--- | :--- | :--- |
| **View all logs** | `journalctl` | Opens in pager (`less`), oldest entries first. Use `sudo` for *all* system logs |
| **Jump to newest logs** | `journalctl -e` | Jumps straight to the end (most recent entries) |
| **Reverse order (newest first)** | `journalctl -r` | Displays newest log entries at the top |
| **Last `N` lines** | `journalctl -n 20` | Shows last 20 lines (default is 10 if no number is given) |
| **Inspect a specific service** | `journalctl -u <unit>` | Filters logs for a systemd unit (e.g., `journalctl -u ssh` or `sshd`) |
| **Follow logs in real time** | `journalctl -f` | Streams live entries (like `tail -f`). Press `Ctrl+C` to exit |
| **Follow a specific service** | `journalctl -u <unit> -f` | Watches live output for one service only |
| **Logs since a specific time** | `journalctl --since "2025-03-28 10:00:00"` | Accepts exact timestamps or `"1 hour ago"`, `"today"`, `"yesterday"` |
| **Logs within a time window** | `journalctl --since "1 hour ago" --until "now"` | Combines `--since` and `--until` to isolate an incident window |
| **Logs from current boot** | `journalctl -b` | Current boot logs (`-b -1` for previous boot) |
| **Logs for a specific user** | `journalctl _UID=<uid>` | Filters by user ID (find UID with `id <username>`) |
| **Check log disk usage** | `journalctl --disk-usage` | Shows space used by active and archived journals |
| **Shrink logs by size** | `sudo journalctl --vacuum-size=500M` | Deletes oldest archived logs until total size is under 500 MB |
| **Shrink logs by age** | `sudo journalctl --vacuum-time=7d` | Deletes archived logs older than 7 days |

## 🧠 Core Concepts & Navigation

* **What is `journalctl`?** CLI utility querying logs managed by **systemd's logging daemon (`systemd-journald`)**. Instead of scattered plain-text files in `/var/log/` (`/var/log/syslog`, `/var/log/auth.log`, `/var/log/messages`), `journald` collects kernel, boot, and service logs in one centralized, indexed binary journal.
* **Pager (`less`) Navigation Keys:** `Space` / `Page Down` (page down), `b` / `Page Up` (page up), `G` (Shift+g: bottom/newest), `g` (top/oldest), `/keyword` (search forward; `n` next, `N` previous), `q` (quit).
* **Disable Pager:** Add `--no-pager` (`journalctl -n 20 --no-pager`) to print directly to terminal or pipe to `grep`.
* **Stacking Flags & Time Rules:** Combine freely (`sudo journalctl -u nginx -e`). Relative times: `"today"`, `"yesterday"`, `"10 minutes ago"`, `"2 hours ago"`. Exact format: `YYYY-MM-DD HH:MM:SS` (omitted time assumes `00:00:00`; omitted date assumes today).

## ⚠️ Gotchas, Traps & Common Mistakes

* **Missing system logs without `sudo`:** Normal users only see logs they are permitted to view unless in the `systemd-journal` or `adm` group—always prefix with `sudo` when troubleshooting system services.
* **Service unit name variations:** Ubuntu/Debian uses `ssh`, while RHEL/Fedora/Arch uses `sshd`.
* **Vacuuming only removes *archived* files:** `--vacuum-*` never deletes the currently active journal file. For permanent automatic caps, set `SystemMaxUse=500M` in `/etc/systemd/journald.conf` and restart `systemd-journald`.

<div class="page-break" style="page-break-before: always; break-before: page;"></div>

> **11. `journalctl` System Logs — Page 2 (Back)** · *Troubleshooting Workflows, User Filtering & Disk Vacuuming*

## 🛠️ Practical Workflows

### 1. Inspecting & Following Services
```bash
sudo journalctl -u apache2                     # All Apache logs
sudo journalctl -u ssh                         # All SSH logs (or sshd on RHEL/Fedora/Arch)
sudo journalctl -u ssh -n 50                   # Last 50 lines for SSH
sudo journalctl -u ssh -f                      # Follow SSH live
```

### 2. Real-World Example: Troubleshooting OpenSSH
1. **Watch live login attempts/errors:** `sudo journalctl -u ssh -f`
2. **Test the connection** from another terminal (`ssh user@server`).
3. **Read the exact failure** in live output (`Failed password`, `Permission denied (publickey)`, invalid directive in `/etc/ssh/sshd_config`, or port binding conflicts).
4. **Filter by priority (optional bonus):** `sudo journalctl -u ssh -p err` *(or `-p warning`)* to show only errors and higher-severity messages.

### 3. Filtering Logs by Time & Specific User (`_UID`)
```bash
sudo journalctl --since "2025-03-28 14:00:00"
sudo journalctl --since "2025-03-28 14:00:00" --until "2025-03-28 14:30:00"
sudo journalctl -u ssh --since "1 hour ago"

id <username>                                  # Example output: uid=1000(jay) gid=1000(jay) ...
sudo journalctl _UID=1000                      # Query all logs for UID 1000
sudo journalctl _UID=1000 --since "today"      # Combine UID filter with time window
```

### 4. Shrinking Log Size with `vacuum`
```bash
journalctl --disk-usage                        # 1. Check current disk usage
sudo journalctl --vacuum-size=100M             # 2. Cap total archived size (accepts K, M, G e.g. 500M, 1G)
sudo journalctl --vacuum-time=2weeks           # 3. Keep by age (accepts s, m, h, d, weeks, months, years e.g. 7d, 1month)
sudo journalctl --vacuum-files=5               # 4. Keep only 5 archived journal files
```
*(Permanent automatic limits: configure `SystemMaxUse=` e.g. `SystemMaxUse=500M` in `/etc/systemd/journald.conf` and restart `systemd-journald`.)*

## 🎯 Active Revision Checklists (Recall from Memory)

* **Incident window triage:** `sudo journalctl -u <unit> --since "1 hour ago" --until "now" -p err`
* **Live daemon debugging:** `sudo journalctl -u <unit> -f` (quit with `Ctrl+C`; pipe output with `--no-pager`)
* **User audit:** `id <user>` → `sudo journalctl _UID=<uid> --since "today"`
* **Disk cleanup:** `journalctl --disk-usage` → `sudo journalctl --vacuum-size=500M` / `--vacuum-time=7d` / `--vacuum-files=5`
