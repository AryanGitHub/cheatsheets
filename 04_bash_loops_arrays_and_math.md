# 04. Bash Loops, Arrays & Integer Math — Quick Revision Cheat Sheet

> **Series:** Bash Scripting · **Module:** 4 of 6 · **Pages:** 2 (Front: Quick Reference / Back: Patterns, Q&A & Exercise)
> **Scope:** `for` and `while` loops, file globbing (`*.txt`), `break`/`continue`, indexed arrays, line-by-line file reading (`IFS= read -r`), and integer math inside `(( ))` vs. `$(( ))`.

## ⚡ Quick Reference Card

| Syntax / Concept | Purpose | Notes |
| :--- | :--- | :--- |
| `do ... done` | Start and end of any loop block | Parallel to `then ... fi` in `if` statements |
| `for item in a b c; do ... done` | Loop over a list of items | Walks through known space-separated items |
| `for i in {1..5}; do ... done` | Loop over a number range | Brace expansion `{start..end}` |
| `for f in *.txt; do ... done` | Loop over matching files (globbing) | Quote `"$f"` inside loop for filenames with spaces |
| <code>[[ -e "$f" ]] &#124;&#124; continue</code> | Empty-glob safety guard | Skips literal `"*.txt"` if zero files match |
| `continue` / `break` | Loop flow control | `continue` skips to next turn; `break` exits loop |
| `arr=("a" "b" "c")` | Create an indexed array | **Spaces** between elements (never commas); 0-indexed |
| `"${arr[@]}"` / `${#arr[@]}` | All array items / Total item count | Always quote `"${arr[@]}"` so multi-word items stay intact |
| `((count++))` / `$((a + b))` | Run math in place / Return result | Integer-only arithmetic (`$((5 / 2))` → `2`) |
| `while IFS= read -r line; do ... done < file` | Safely read a file line by line | `IFS=` preserves leading/trailing spaces; `-r` keeps raw `\` |

## 🧠 Core Concepts & Rules

### 1. `for` Loops (Lists, Ranges & File Globbing)
```bash
for fruit in apple banana mango; do echo "I like $fruit"; done
for i in {1..5}; do echo "Step number: $i"; done

for file in *.txt; do
    [[ -e "$file" ]] || continue    # Safety check if no .txt files exist
    echo "Processing: $file"
    cp "$file" "backup_${file}"
done
```

### 2. `while` Loops (Counters & File Reading)
```bash
count=1
while [[ $count -le 3 ]]; do
    echo "Attempt $count..."
    ((count++))
done
```

```bash
while IFS= read -r line; do
    echo "Pinging: $line"
done < servers.txt
```

### 3. Arrays & Integer Math (`(( ))` vs `$(( ))`)
* **Arrays:** `fruits=("apple" "banana" "mango" "green grape")` → `${fruits[0]}` (`apple`), `${fruits[3]}` (`green grape`), `${#fruits[@]}` (`4`), append with `fruits+=("orange")`, iterate safely with `for fruit in "${fruits[@]}"`.
* **Math modes:** `(( ... ))` updates variables in place with no stdout (`((count++))`, `((count += 5))`). `$(( ... ))` evaluates math and returns the answer (`sum=$((a + b))`, `echo $((10 * 3))`).

## ⚠️ Gotchas, Traps & Common Mistakes

* **Empty glob quirk:** When zero `.txt` files exist, Bash does **not** return an empty list—it leaves the literal string `"*.txt"` in `$file` and runs the loop once (which would run `cp "*.txt" "backup_*.txt"` and error)! Always guard with `[[ -e "$file" ]] || continue`.
* **Math without `(( ))`:** Bash treats values as plain strings by default: `a=2; b=3; sum=$a+$b` prints literal `2+3` (NOT `5`).
* **Integer division only:** Bash math truncates decimals (`$((5 / 2))` evaluates to `2`, not `2.5`).
* **Array pitfalls:** Separate items with **spaces, NOT commas**, and always iterate with `"${fruits[@]}"` (`@` + double quotes) so `"green grape"` isn't split into two words.

<div class="page-break" style="page-break-before: always; break-before: page;"></div>

> **04. Bash Loops, Arrays & Integer Math — Page 2 (Back)** · *Workflows, Q&A & Hands-On Practice*

## 🛠️ Practical Workflows & Sandbox Setup

### Sandbox & Dummy Files
```bash
mkdir -p ~/bash_sandbox/module4 && cd ~/bash_sandbox/module4
touch report1.txt report2.txt report3.txt notes.log
printf "server1\nserver2\nserver3\n" > servers.txt
```

### Full Array Reference Snippet
```bash
#!/usr/bin/env bash
fruits=("apple" "banana" "mango" "green grape")
echo "${fruits[0]}"            # apple
echo "${fruits[3]}"            # green grape
echo "Total: ${#fruits[@]}"    # 4
fruits+=("orange")
for fruit in "${fruits[@]}"; do
    echo "I like $fruit"
done
```

## 💡 Deep-Dive Q&A

* **Can we store a list in a variable? (Arrays):** Yes—use `(...)` with spaces (not commas). Index from `0` (`${fruits[0]}`), count with `${#fruits[@]}`, append with `+=("item")`, and loop safely with `"${fruits[@]}"`.
* **Why is there no `if` in `[[ -e "$file" ]] || continue`?** Two mechanisms combine: (1) the `cmd1 || cmd2` shortcut runs `cmd2` (`continue`) only when `cmd1` (`[[ -e "$file" ]]`) fails (equivalent to `if [[ ! -e "$file" ]]; then continue; fi`), and (2) it guards against Bash's empty-glob quirk where `"*.txt"` stays literal when no file matches.
* **Why put math inside `(( ))`?** Because Bash defaults to string mode (`sum=$a+$b` gives `2+3`). `(( ... ))` runs integer arithmetic in place silently, while `$(( ... ))` returns the computed value so you can store (`sum=$((a + b))`) or print it.

## 🎯 Active Recall Drill & Hands-On Exercise

### Hands-On Task: `organize.sh`
Inside `~/bash_sandbox/module4`, create `organize.sh` that:
1. Creates two folders: `text_files` and `log_files` (`mkdir -p`).
2. Loops through all files in the current directory (`for file in *; do`).
3. If the file ends in `.txt` (`[[ "$file" == *.txt ]]`), moves it into `text_files/`.
4. If the file ends in `.log`, moves it into `log_files/`.
5. Prints what it moved.

### Reference Solution
```bash
#!/usr/bin/env bash

mkdir -p text_files log_files

for file in *; do
    # Skip directories so we only check files
    [[ -f "$file" ]] || continue

    if [[ "$file" == *.txt ]]; then
        mv "$file" text_files/
        echo "Moved $file -> text_files/"
    elif [[ "$file" == *.log ]]; then
        mv "$file" log_files/
        echo "Moved $file -> log_files/"
    fi
done
```
Run it and verify with `ls text_files` and `ls log_files`.
