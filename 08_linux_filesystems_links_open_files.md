# 08. Linux Filesystems, Links & Open Files — Quick Revision Cheat Sheet

> **Series:** Linux System & Storage · **Pages:** 2 (Front: Weak Spots & Complete Command Reference / Back: Blank-Slate Recall Drill & Habits)
> **Scope:** Block devices & mounts (`lsblk`, `findmnt`, `mount`, `umount`), hard vs. soft links & inode forensics (`ln`, `ls`, `stat`, `readlink`, `find`), disk usage (`du`, `sort`), and open/ghost files (`lsof`).

## ⚡ Quick-Focus Weak Spots (Review These First ★)

| Topic | Exact Command | Common Slip to Avoid | Memory Hook |
| :--- | :--- | :--- | :--- |
| **Custom `lsblk` columns** | `lsblk -o NAME,TYPE,SIZE,FSTYPE,MOUNTPOINT` | Lowercase, `filesystem`, or `mount_point` | **ALL CAPS**, no underscores, short `FSTYPE` |
| **Mount tree + disk usage** | `findmnt --df` | Plain `findmnt` (no usage stats) | Same name as the `df` command |
| **`du` depth limit** | `du -h -d 1 /var 2>/dev/null` | — | `-d` for **d**epth (or `--max-depth=1`) |
| **Ghost (unlinked) files** | `sudo lsof +L1` | — | **L**ink count less than **1** (zero links left) |

## 🧠 Complete Command Reference & When to Use Them

### A. Block Devices & Mounts (`lsblk`, `findmnt`, `mount`, `umount`)
| Command | When to Use It | Key Details & Safety Notes |
| :--- | :--- | :--- |
| `lsblk` | Quick overview of block devices (disks, partitions) and tree | Shows which partition holds `/`. |
| `lsblk -f` | Inspect **f**ilesystem types, UUIDs, and mount points | Great for checking UUIDs before editing `/etc/fstab`. |
| `lsblk -o NAME,TYPE,SIZE,FSTYPE,MOUNTPOINT` | Custom table with only chosen columns | Always **ALL CAPS** column names. Run `lsblk --help` for full list. |
| `findmnt` | Display full active mount tree | Cleaner and more readable than raw `mount`. |
| `findmnt --df` | All mounted filesystems + disk usage (`SIZE`, `USED`, `AVAIL`, `USE%`) | Add `--tree` for usage columns in tree view. |
| `findmnt /` | Exact mount info for root filesystem | Shows source device and mount options for `/`. |
| `findmnt --target /tmp/app/cache` | Find which mount contains a deep path (even if not a mount point) | Short form: `-T`. Walks up parents until hitting mount point. |
| `sudo mount -o loop ./scratch.img /mnt/lab` | Mount a formatted disk image onto an empty directory | Needs `sudo`. Modern Linux auto-detects loop, `-o loop` stays portable. |
| `sudo umount /mnt/lab` | Cleanly detach (unmount) filesystem or loop image | Spelled **`umount`** (no first `n`). Needs `sudo`. |

### B. Links & Inode Forensics (`ln`, `ls`, `stat`, `readlink`, `find`)
| Command | When to Use It | Key Details & Safety Notes |
| :--- | :--- | :--- |
| `ln ./data.txt data_hard.txt` | Create **hard link** to exact same inode as `data.txt` | Link count rises (`1` → `2`). Deleting `data.txt` leaves `data_hard.txt` **readable**. |
| `ln -s ./data.txt data_sym.txt` | Create **symbolic (soft) link** to a path string | Gets its own new inode. Deleting `data.txt` makes `data_sym.txt` a **broken link**. |
| `ls -li data.txt data_hard.txt data_sym.txt` | Verify inode (`-i`), link counts (`-l`), and `->` targets side by side | Pass specific filenames to avoid directory clutter. |
| `stat data_sym.txt` | Inspect full metadata (inode, link count, file type, perms, timestamps) | Inspects symlink itself by default; use `stat -L` to follow to target. |
| `readlink -f latest_cfg` | Resolve symlink chain to final canonical absolute path | `-f` = **f**ull / canonical path. |
| `find /srv -inum 482910 2>/dev/null` | Find all hard links under `/srv` sharing an inode number | `2>/dev/null` hides permission errors (or use `sudo` for locked folders). |

### C. Disk Usage & Open Files (`du`, `sort`, `lsof`) — *(see Page 2 for full drill & confidence habits)*

<div class="page-break" style="page-break-before: always; break-before: page;"></div>

> **08. Linux Filesystems, Links & Open Files — Page 2 (Back)** · *Disk Usage, Open Files, Recall Drill & Habits*

## 🧠 Command Reference (cont.) — Disk Usage & Open Files (`du`, `sort`, `lsof`)

| Command | When to Use It | Key Details & Safety Notes |
| :--- | :--- | :--- |
| <code>du -sh ./* 2>/dev/null &#124; sort -h</code> | Summarize item sizes in current dir & sort human-readably | Accurately sorts `500M` before `2G`. |
| `du -h -d 1 /var 2>/dev/null` | Total size of `/var` and **only** immediate top-level subdirs | Equivalent to `du -h --max-depth=1 /var 2>/dev/null`. |
| `sudo lsof +D /mnt/lab` | Fix `umount: target is busy` (processes holding files in `/mnt/lab`) | Capital **`+D`** recursive (lowercase `+d` = top level only). Use `sudo`. |
| `sudo lsof +L1` | Find deleted ("ghost") files still open and consuming space | Explains why `df` shows 100% full while `du` shows free space. |
| `lsof -u "$USER"` | List all open files belonging to currently logged-in user | Always keep double quotes around `"$USER"`. |
| `lsof -c bash` | List open files belonging to processes matching command name | `-c` = **c**ommand name. |

## 🎯 Daily Blank-Slate Recall Drill (Active Recall — 10–15 Minutes/Day)

Test yourself without looking at Page 1. Type answers from memory in a terminal or scratchpad first, then verify every flag and argument:

| # | Drill Prompt | Exact Solution |
| :--- | :--- | :--- |
| **Q1** | **Custom Block-Device Table:** List block devices displaying *only* 5 columns in exact order: name, type, size, filesystem type, mount point. | `lsblk -o NAME,TYPE,SIZE,FSTYPE,MOUNTPOINT` |
| **Q2** | **Mount Tree & Path Lookup:** (1) Full mount tree with disk-usage stats. (2) Which mounted filesystem contains `/tmp/app/cache`? | `findmnt --df` <br> `findmnt --target /tmp/app/cache` |
| **Q3** | **Loop Image Mount & Cleanup:** Mount formatted `scratch.img` on empty `/mnt/lab`, then unmount cleanly. | `sudo mount -o loop ./scratch.img /mnt/lab` <br> `sudo umount /mnt/lab` |
| **Q4** | **Hard Link vs. Soft Link:** From `data.txt`: (1) hard link `data_hard.txt`, (2) symlink `data_sym.txt`, (3) list all three with inode, link count & target. | `ln ./data.txt data_hard.txt` <br> `ln -s ./data.txt data_sym.txt` <br> `ls -li data.txt data_hard.txt data_sym.txt` |
| **Q5** | **Link Forensics:** (1) Metadata for `data_sym.txt`. (2) Resolve chained symlink `latest_cfg` to final absolute path. (3) Find hard links under `/srv` sharing inode `482910` hiding permission errors. | `stat data_sym.txt` <br> `readlink -f latest_cfg` <br> `find /srv -inum 482910 2>/dev/null` |
| **Q6** | **Disk Usage & Sorting:** (1) Human-readable sizes for `/var` & immediate top-level subdirs only, hiding errors. (2) Summarize current dir items sorted smallest to largest (`500M` before `2G`). | `du -h -d 1 /var 2>/dev/null` *(or `--max-depth=1`)* <br> <code>du -sh ./* 2>/dev/null &#124; sort -h</code> |
| **Q7** | **Busy Mount Troubleshooting:** `umount /mnt/lab` fails with `target is busy`. Find every process holding an open file anywhere under `/mnt/lab`. | `sudo lsof +D /mnt/lab` |
| **Q8** | **Ghost Files & User Files:** (1) Find unlinked (deleted) open files still consuming disk space. (2) List all open files belonging to your current logged-in user. | `sudo lsof +L1` <br> `lsof -u "$USER"` |

## 💡 How to Build Real Terminal Confidence

1. **Memorize the tool, look up the flag:** Real fluency isn't memorizing every flag—it is knowing *which tool* solves the problem and comfortably running `<command> --help` or `man <command>` to grab the exact flag in seconds.
2. **Recall before re-reading:** Test yourself on the Daily Blank-Slate Recall Drill on **Day 1, Day 3, and Day 7**. Struggling for 10 seconds to recall a flag before checking builds far stronger memory than passive table reading.
3. **Practice safely in `/tmp/sandbox`:** Create a disposable folder (`mkdir -p /tmp/sandbox && cd /tmp/sandbox`) to experiment freely without risking your OS.
4. **Type manually (skip copy-paste):** Muscle memory for patterns like `2>/dev/null`, `./*`, and `| sort -h` eliminates hesitation.
5. **Keep safety guardrails on autopilot:** Only use `sudo` when root is actually needed, and always double-check target paths before hitting Enter on `rm` or `umount`.
