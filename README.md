# Linux & Bash Revision Cheat Sheets — Master Index

> **Purpose:** Uniform, page-wise revision cheat sheets built from the learning guides in this repository (plus dedicated `pgrep`/`pkill` process control)—preserving 100% of commands, flags, rules, Q&As, recall drills, and reference solutions in one consistent layout.

## 📐 Common Cheat-Sheet Layout

Every file follows the same visual rhythm so you always know where to look during quick revision:

* **Page 1 (Front — Fast Scan):**
  * **`⚡ Quick Reference Card`** — Top table of commands, flags, syntax, and weak-spot highlights (`★`).
  * **`🧠 Core Concepts & Rules`** — Mental models, operators, diagrams, and syntax rules.
  * **`⚠️ Gotchas, Traps & Common Mistakes`** — Pitfalls to avoid at a glance.
* **Page 2 (Back — Practice & Mastery):**
  * **`🛠️ Practical Workflows & Examples`** — Sandbox setup, pipelines, and real-world workflows.
  * **`💡 Deep-Dive Q&A`** — "Why" and "how" explanations from your study sessions.
  * **`🎯 Active Recall Drills & Exercises`** — Recall prompts, checklists, and full reference solutions.
* *(Topics `07` and `10` span **3 clean pages**, and topic `13` spans **4 clean pages** (2 duplex sheets), so dense tables, scenarios, unit anatomy, symbol versioning, and inspection notes fit comfortably on A4 without spilling across pages.)*

## 📚 Complete Cheat-Sheet Catalog

| # | Cheat Sheet | Series | Pages | Source Note |
| :-: | :--- | :--- | :-: | :--- |
| **01** | [01. Bash Foundations & Your First Script](./01_bash_foundations_and_first_script.md) | Bash Scripting (Mod 1) | 2 | [module_1_revision_guide.md](../bash%20learning/module_1_revision_guide.md) |
| **02** | [02. Bash Data, Quoting & User Input](./02_bash_data_quoting_and_input.md) | Bash Scripting (Mod 2) | 2 | [module_2_revision_guide.md](../bash%20learning/module_2_revision_guide.md) |
| **03** | [03. Bash Exit Codes & Control Flow](./03_bash_exit_codes_and_control_flow.md) | Bash Scripting (Mod 3) | 2 | [module_3_revision_guide.md](../bash%20learning/module_3_revision_guide.md) |
| **04** | [04. Bash Loops, Arrays & Integer Math](./04_bash_loops_arrays_and_math.md) | Bash Scripting (Mod 4) | 2 | [module_4_revision_guide.md](../bash%20learning/module_4_revision_guide.md) |
| **05** | [05. Bash Pipes, Redirection & Text Processing](./05_bash_pipes_redirection_and_text.md) | Bash Scripting (Mod 5) | 2 | [module_5_revision_guide.md](../bash%20learning/module_5_revision_guide.md) |
| **06** | [06. Bash Production Habits: Functions, Strict Mode & `cron`](./06_bash_production_functions_strict_cron.md) | Bash Scripting (Mod 6) | 2 | [module_6_revision_guide.md](../bash%20learning/module_6_revision_guide.md) |
| **07** | [07. `grep` & Regular Expressions](./07_grep_and_regex.md) | Linux CLI & Text | 3 | [grep & Regex Complete Revision Guide.md](../grep%20&%20Regex%20Complete%20Revision%20Guide.md) |
| **08** | [08. Linux Filesystems, Links & Open Files](./08_linux_filesystems_links_open_files.md) | Linux System & Storage | 2 | [Linux Filesystems, Links & Open Files Revision Guide.md](../Linux%20Filesystems,%20Links%20&%20Open%20Files%20Revision%20Guide.md) |
| **09** | [09. Linux Job Control](./09_linux_job_control.md) | Linux Shell & Processes | 2 | [Linux Job Control — Revision README.md](../Linux%20Job%20Control%20—%20Revision%20README.md) |
| **10** | [10. Systemd Services, Unit Files & Process Tracing](./10_systemd_services_and_units.md) | Linux Administration | 3 | [systemd_cheat_sheet_revision_notes.md](../systemd_cheat_sheet_revision_notes.md) |
| **11** | [11. `journalctl` System Logs](./11_journalctl_logs.md) | Linux Administration | 2 | [journalctl_cheat_sheet_revision_notes.md](../journalctl_cheat_sheet_revision_notes.md) |
| **12** | [12. `pgrep` & `pkill` (Process Lookup & Signaling)](./12_pgrep_and_pkill.md) | Linux Shell & Processes | 2 | Added companion sheet (`procps-ng`) |
| **13** | [13. `file`, `ldd` & ELF Binary Inspection](./13_file_and_ldd.md) | Linux Binaries & Debugging | 4 | Added from user revision guide |

## 🖨️ Turning Cheat Sheets into Page-Wise A4 & Legal Prints

All files contain explicit `<div class="page-break" ...></div>` markers and pair with the print stylesheets in [`styles/`](./styles/):
* **A4 (`210mm × 297mm`):** [`styles/cheatsheet-a4.css`](./styles/cheatsheet-a4.css)
* **Legal (`8.5in × 14in`):** [`styles/cheatsheet-legal.css`](./styles/cheatsheet-legal.css)

### Option A: Obsidian Export to PDF (Recommended)
1. Copy [`styles/cheatsheet-a4.css`](./styles/cheatsheet-a4.css) and [`styles/cheatsheet-legal.css`](./styles/cheatsheet-legal.css) into your vault's `.obsidian/snippets/` folder.
2. In Obsidian, open **Settings → Appearance → CSS snippets** and enable **only the target size** (`cheatsheet-a4` *or* `cheatsheet-legal`).
3. Open any cheat sheet and choose **Export to PDF**:
   * **Page size:** Match the active snippet (**A4** or **Legal**).
   * **Margins:** **Minimum** (or **None** if available—the CSS sets `9mm–10mm` page margins via `@page`).
   * **Duplex tip:** Print 2-page sheets (`01`–`06`, `08`, `09`, `11`, `12`) double-sided (*flip on long edge*) to create single-card Front/Back study sheets.

### Option B: Browser Print / Markdown Viewer (`Ctrl+P`)
1. Open the rendered Markdown with either CSS file attached.
2. Press `Ctrl+P` → **Paper size:** `A4` or `Legal` · **Margins:** `None` (handled by `@page`) · Enable **Background graphics** so table headers and callout cards keep crisp shading.
