# 01. Bash Foundations & Your First Script — Quick Revision Cheat Sheet

> **Series:** Bash Scripting · **Module:** 1 of 6 · **Pages:** 2 (Front: Quick Reference / Back: Practice & Drills)
> **Scope:** Setting up a safe practice sandbox, writing your first Bash script, shebangs, comments, command substitution, permissions, and execution.

## ⚡ Quick Reference Card

| Command / Syntax | Purpose | Key Detail |
| :--- | :--- | :--- |
| `mkdir -p folder/sub` | Safely create nested directories | Creates missing parents; no error if folder already exists |
| `cd <dir>` | Change current working directory | Navigate into your isolated sandbox before experimenting |
| `pwd` | Print current working directory | Confirm exact location before running file operations |
| `#!/usr/bin/env bash` | Portable shebang (**Line 1** of every script) | Uses `env` to locate `bash` across Linux distros and macOS |
| `# comment` | Add a human note ignored by Bash | Everything on the line after `#` is skipped at runtime |
| `echo "text"` | Print text to the terminal screen | Supports plain strings and command substitutions |
| `$(command)` | Command substitution | Runs `command` first and inserts its output directly into text |
| `chmod +x script.sh` | Grant execute (`x`) permission | New text files are non-executable until granted once (`+` adds `x`) |
| `./script.sh` | Run an executable script in current folder | `./` tells Bash to look in the current directory |

## 🧠 Core Concepts & Rules

### 1. Safe Practice Sandbox
Always practice file-manipulation scripts in an isolated folder so mistakes cannot affect important system or personal files:

```bash
mkdir -p ~/bash_sandbox/module1
cd ~/bash_sandbox/module1
pwd
```

### 2. Anatomy of Your First Script (`hello.sh`)
Create `hello.sh` (using `nano hello.sh` or any code editor) and make it runnable once with `chmod +x`:

```bash
#!/usr/bin/env bash
# This is a comment. Bash ignores everything on a line after #.

echo "Hello from the sandbox!"
echo "Today is: $(date)"
echo "You are currently in: $(pwd)"
```

```bash
chmod +x hello.sh
./hello.sh
```

### 3. Essential Building Blocks
* **Shebang (`#!/usr/bin/env bash`):** Tells the OS which interpreter runs the file. Using `env` improves portability across Linux distributions and macOS.
* **Comments (`#`):** Leave notes for yourself or teammates; completely ignored by Bash.
* **`echo`:** Prints messages or evaluated command results to standard output.
* **Command Substitution (`$(command)`):** Executes the inner command first and splices its output inline—one of the most common Bash patterns.

## ⚠️ Gotchas, Traps & Common Mistakes

* **Shebang position matters:** `#!/usr/bin/env bash` **must** be on **Line 1** (no blank lines or comments above it).
* **Permission denied on first run:** Newly created `.sh` files lack execute (`x`) permission by default; run `chmod +x file.sh` once before executing.
* **Command not found when running `hello.sh`:** Bash does not search the current directory automatically for security—always prefix with **`./`** (`./hello.sh`).

<div class="page-break" style="page-break-before: always; break-before: page;"></div>

> **01. Bash Foundations & Your First Script — Page 2 (Back)** · *Workflows, Q&A & Hands-On Practice*

## 🛠️ Practical Workflows & Setup

### Complete First-Run Checklist
1. **Create & enter sandbox:** `mkdir -p ~/bash_sandbox/module1 && cd ~/bash_sandbox/module1`
2. **Verify location:** `pwd`
3. **Write script:** `nano hello.sh` (add `#!/usr/bin/env bash` on Line 1 + commands)
4. **Make executable (once):** `chmod +x hello.sh`
5. **Execute from current directory:** `./hello.sh`

## 💡 Deep-Dive Key Points

* **Why `#!/usr/bin/env bash` instead of a fixed path?** Different Linux distributions and macOS can place `bash` in different paths; `env` looks up `bash` on the system `PATH`, keeping scripts portable.
* **Why `mkdir -p` for sandboxes?** Unlike plain `mkdir`, `-p` creates any missing parent folders (`~/bash_sandbox` and `module1`) in one step and stays silent (no error) if the folder already exists.
* **How `$(...)` nests inside strings:** Inside double quotes (`"Today is: $(date)"`), Bash runs `date` first, then prints the resulting timestamp inline.

## 🎯 Active Recall Drill & Hands-On Exercise

### Hands-On Task: `sysinfo.sh`
Inside `~/bash_sandbox/module1`, create an executable script called `sysinfo.sh` that prints:
1. Your current username (hint: `whoami`).
2. Your current directory (`pwd`).
3. The list of files in the current directory (`ls -la`).

Make it executable and run it.

### Reference Solution
```bash
#!/usr/bin/env bash

echo "Current user: $(whoami)"
echo "Current directory: $(pwd)"
echo "Files in this directory:"
ls -la
```
Run it with:

```bash
chmod +x sysinfo.sh
./sysinfo.sh
```
