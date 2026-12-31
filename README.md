# Linux & Bash Cheat Sheets

Quick-revision sheets for Bash scripting and Linux CLI/admin—formatted for both web browsing and page-wise **A4 / Legal** printing.

**Live site:** <https://aryangithub.github.io/cheatsheets/> *(13 sheets · 30 pages total)*

## Cheat Sheets

### Bash Scripting
| # | Sheet | Pages | Covers |
| :-: | :--- | :-: | :--- |
| **01** | [Bash Basics & First Script](./01_bash_foundations_and_first_script.md) | 2 | Sandbox, shebang, comments, `$(cmd)`, `chmod +x` |
| **02** | [Variables, Quoting & Input](./02_bash_data_quoting_and_input.md) | 2 | Variables, quoting rules, `$0`–`$@`, `read -p` / `-sp` |
| **03** | [Exit Codes & If/Else](./03_bash_exit_codes_and_control_flow.md) | 2 | `$?`, `[[ ]]` operators, `&&` / `||`, POSIX `[ ]` |
| **04** | [Loops, Arrays & Math](./04_bash_loops_arrays_and_math.md) | 2 | `for` / `while`, globbing, `IFS= read -r`, arrays, `(( ))` |
| **05** | [Pipes & Redirection](./05_bash_pipes_redirection_and_text.md) | 2 | `>`, `2>`, `&>`, `tee`, pipes, `cut`/`awk`/`sed`, heredocs |
| **06** | [Functions, Strict Mode & Cron](./06_bash_production_functions_strict_cron.md) | 2 | `local`, return vs. `echo`, `set -euo pipefail`, `crontab` |

### Linux CLI & Processes
| # | Sheet | Pages | Covers |
| :-: | :--- | :-: | :--- |
| **07** | [`grep` & Regex](./07_grep_and_regex.md) | 3 | Flags, 5 regex bricks, BRE vs. ERE, 11 `server.log` scenarios |
| **09** | [Job Control](./09_linux_job_control.md) | 2 | Job states, Job ID vs. PID, `Ctrl+Z`, `fg`/`bg`, `nohup`, `tmux` |
| **12** | [`pgrep` & `pkill`](./12_pgrep_and_pkill.md) | 2 | Filter flags, signals, 15-char limit, exit codes, safe kills |

### Storage & Binaries
| # | Sheet | Pages | Covers |
| :-: | :--- | :-: | :--- |
| **08** | [Filesystems, Links & `lsof`](./08_linux_filesystems_links_open_files.md) | 2 | `lsblk`, `findmnt`, `mount`, links/inodes, `du`, `lsof +D`/`+L1` |
| **13** | [`file`, `ldd` & ELF](./13_file_and_ldd.md) | 4 | `file`, `ldd`, `.so` / glibc symbol versioning, `readelf`/`objdump`/`nm` |

### Systemd & Logs
| # | Sheet | Pages | Covers |
| :-: | :--- | :-: | :--- |
| **10** | [`systemd` & Services](./10_systemd_services_and_units.md) | 3 | `systemctl`, unit files, drop-in overrides, unit search & tracing |
| **11** | [`journalctl` Logs](./11_journalctl_logs.md) | 2 | Pager keys, `-u`/`-f`, `--since`, `_UID`, `--vacuum-*` |

## Common Layout

* **Front (Page 1):** Quick Reference → Core Concepts → `⚠️` Common Mistakes.
* **Back (Page 2):** Workflows & Setup → Q&A → Recall Drills / Exercises.
* **Multi-page sheets:** `07` and `10` are **3 pages**; `13` is **4 pages** (2 double-sided sheets).

## Printing (A4 & Legal)

Print stylesheets live in `styles/`: [`cheatsheet-a4.css`](./styles/cheatsheet-a4.css) (`210mm × 297mm`) and [`cheatsheet-legal.css`](./styles/cheatsheet-legal.css) (`8.5in × 14in`).

* **Obsidian PDF export:** Copy both CSS files to `.obsidian/snippets/`, enable **only one** size in **Settings → Appearance → CSS snippets**, then **Export to PDF** with matching paper size and **Minimum/None** margins.
* **Browser (`Ctrl+P`):** Open any sheet on the live site → Paper: **A4** (or **Legal** after switching `extra_css` in `mkdocs.yml`) · Margins: **None** · enable **Background graphics**.
* **Double-sided tip:** Print 2-page sheets (`01`–`06`, `08`, `09`, `11`, `12`) flipped on the long edge for single-card Front/Back sheets.
