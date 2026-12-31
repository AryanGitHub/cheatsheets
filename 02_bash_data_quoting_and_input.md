# 02. Bash Data, Quoting & User Input — Quick Revision Cheat Sheet

> **Series:** Bash Scripting · **Module:** 2 of 6 · **Pages:** 2 (Front: Quick Reference / Back: Workflows, Q&A & Exercise)
> **Scope:** Storing data in variables, the golden rules of quoting, command-line positional arguments (`$0`–`$@`), and interactive input with `read`.

## ⚡ Quick Reference Card

| Syntax / Command | Purpose | Key Detail |
| :--- | :--- | :--- |
| `x="hello"` | Assign a variable | **Strictly NO spaces** around `=` |
| `"$x"` | Safely expand a variable | Protects values/filenames containing spaces |
| `'text'` vs `"text"` | Single vs. Double quotes | `'...'` = literal text (zero expansion); `"..."` = expands `$vars` and `$(cmds)` |
| `${x}_file` | Curly-brace expansion | Separates variable name from adjacent letters or underscores |
| `$0` | Script name | Name of the script being run |
| `$1`, `$2` | Positional arguments | 1st and 2nd command-line arguments passed to the script |
| `$#` / `$@` | Argument count / All arguments | Total number of arguments / Full list of arguments passed |
| `read -p "Prompt: " var` | Prompt user for input | `-p` prints prompt on same line and stores input in `var` |
| `read -sp "Pin: " pin; echo ""` | Hidden interactive input | `-s` hides keystrokes (passwords/PINs); `echo ""` forces a new line |
| `unset var` | Remove variable from memory | Security habit: clear sensitive values after use |

## 🧠 Core Concepts & Rules

### 1. Variables & The Golden Rule of Quoting
```bash
#!/usr/bin/env bash
name="Alex"
folder_name="My Project Notes"

echo "Hello, $name"                              # Double quotes: expands $name
echo 'Hello, $name'                              # Single quotes: prints literal $name
echo "Creating backup: ${name}_backup.tar.gz"    # Braces separate $name from _backup
mkdir -p "$folder_name"                          # Creates ONE folder, not three
```

### 2. Command-Line Arguments (`$0`, `$1`, `$2`, `$@`, `$#`)
Pass inputs right on the command line (just like `cp source.txt dest.txt`):

```bash
#!/usr/bin/env bash
echo "Script name: $0"
echo "Hello, $1! Welcome to $2."
echo "Total arguments given: $#"
echo "All arguments: $@"
```

### 3. Interactive Input (`read`)
* **`-p`**: Displays prompt inline before reading input.
* **`-s`**: Silent mode—stops the terminal from displaying keystrokes while typing.

## ⚠️ Gotchas, Traps & Common Mistakes

* **Spaces around `=` (`var = "value"`):** Fails because Bash interprets `var` as a command name and `=` as an argument. Always write `var="value"`.
* **Unquoted variables (`mkdir -p $folder_name`):** Without `""`, `"My Project Notes"` splits into three separate folders (`My`, `Project`, `Notes`). Always wrap variables in `"$var"`.
* **Adjacent text without braces (`$name_backup`):** Bash looks for a variable named `name_backup` instead of `name`. Use `${name}_backup`.
* **Merged output after `read -sp`:** `-s` also hides the **Enter** newline, leaving the cursor stuck right after the prompt (e.g., `Enter input 2:hii`). Always follow `read -sp` with `echo ""`.

<div class="page-break" style="page-break-before: always; break-before: page;"></div>

> **02. Bash Data, Quoting & User Input — Page 2 (Back)** · *Workflows, Q&A & Hands-On Practice*

## 🛠️ Practical Workflows & Sandbox Setup

### Sandbox & Example Scripts
```bash
mkdir -p ~/bash_sandbox/module2 && cd ~/bash_sandbox/module2
```
Running positional-argument script `greet.sh`:

```bash
chmod +x greet.sh
./greet.sh "Sam" "DevOps"
```
Interactive input script with hidden PIN and clean newline:

```bash
#!/usr/bin/env bash

read -p "Enter a filename to create: " filename
read -sp "Enter a secret pin (hidden): " pin
echo "" # Moves cursor to a fresh line after hidden input

touch "$filename"
echo "Created $filename successfully."
```

## 💡 Deep-Dive Q&A

### Can you `echo` a hidden variable captured by `read -sp`?
* **Yes.** `read -s` only stops the terminal from echoing keystrokes *while you are typing*. Once you press Enter, the value is stored as normal plain text in the variable, so `echo "$pin"` will print it.
* **Security habit:** Avoid echoing sensitive values (especially into log files), and clear them from memory as soon as you finish using `unset pin`.

### Why does terminal output look merged on the same line after `read -sp`?
* Because silent mode (`-s`) suppresses echoing the **Enter** key (newline) as well as your characters, leaving the cursor stranded right after the prompt (e.g., `Enter input 2:hii`).
* **Fix:** Always place an empty `echo ""` immediately after `read -sp` to move the cursor to a fresh line before printing anything else.

## 🎯 Active Recall Drill & Hands-On Exercise

### Hands-On Task: `quick_backup.sh`
Inside `~/bash_sandbox/module2`, create `quick_backup.sh` that:
1. Takes a **filename** as the first command-line argument (`$1`).
2. Copies that file to a new file named `<original_name>_backup_<YYYY-MM-DD>` (hint: `$(date +%F)` outputs `YYYY-MM-DD`).
3. Prints a confirmation message showing the new backup filename.

### Reference Solution
```bash
#!/usr/bin/env bash

original_file="$1"
backup_file="${original_file}_backup_$(date +%F)"

cp "$original_file" "$backup_file"
echo "Backup created: $backup_file"
```
Test it with:

```bash
touch notes.txt
chmod +x quick_backup.sh
./quick_backup.sh notes.txt
```
